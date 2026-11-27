export const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ||
  window.location.origin;
export const realtimeOrigin = import.meta.env.VITE_REALTIME_ORIGIN || API_URL;
export const hasApi = !!API_URL;

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public field?: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

type SessionTokens = { accessToken: string; refreshToken: string };
let storage = sessionStorage.getItem("fedha.token")
  ? sessionStorage
  : localStorage;
let token = storage.getItem("fedha.token");
export function clearSession() {
  token = null;
  for (const store of [sessionStorage, localStorage]) {
    store.removeItem("fedha.token");
    store.removeItem("fedha.refresh");
  }
}
export function saveSession(tokens: SessionTokens, remember: boolean) {
  clearSession();
  storage = remember ? localStorage : sessionStorage;
  token = tokens.accessToken;
  storage.setItem("fedha.token", token);
  storage.setItem("fedha.refresh", tokens.refreshToken);
}
let refreshing: Promise<boolean> | null = null;
async function renew() {
  const refreshToken = storage.getItem("fedha.refresh");
  if (!refreshToken) return false;
  const res = await fetch(API_URL + "/v1/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (storage.getItem("fedha.refresh") !== refreshToken) return false;
  if (!res.ok) {
    if (res.status === 401) clearSession();
    return false;
  }
  saveSession(await res.json(), storage === localStorage);
  return true;
}
async function requestApi(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<Response> {
  if (!API_URL) throw new ApiError(0, "no_api", "API não configurada");
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.json !== undefined) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const request = () =>
    fetch(`${API_URL}/v1${path}`, {
      ...init,
      headers,
      body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
      credentials: "include",
    });
  let res = await request();
  if (res.status === 401 && token && !path.startsWith("/auth/")) {
    refreshing ??= renew().finally(() => {
      refreshing = null;
    });
    if (await refreshing) {
      headers.set("Authorization", "Bearer " + token);
      res = await request();
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const e = body?.error ?? {};
    throw new ApiError(
      res.status,
      e.code ?? "http_error",
      e.message ?? `Erro ${res.status}`,
      e.field,
      e.details,
    );
  }
  return res;
}
export async function download(path: string, filename: string, method = "GET") {
  const blob = await (await requestApi(path, { method })).blob();
  const url = URL.createObjectURL(blob),
    link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function api<T>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const res = await requestApi(path, init);
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (body === null)
    throw new ApiError(
      502,
      "invalid_response",
      "A API não está disponível. Tenta novamente.",
    );
  return body as T;
}

/** Tempo real do painel: fila, saídas e avisos. Volta a ligar-se com espera crescente. */
export function dashboardSocket(
  onMessage: (type: string, data: unknown) => void,
) {
  if (!API_URL) return () => {};
  let ws: WebSocket | null = null;
  let retry = 0;
  let closed = false;
  const open = () => {
    if (closed) return;
    ws = new WebSocket(
      `${realtimeOrigin.replace(/^http/, "ws")}/v1/realtime/dashboard${token ? `?token=${encodeURIComponent(token)}` : ""}`,
    );
    ws.onopen = () => {
      retry = 0;
    };
    ws.onmessage = (m) => {
      try {
        const { type, data } = JSON.parse(String(m.data));
        onMessage(type, data);
      } catch {
        /* */
      }
    };
    ws.onclose = () => {
      if (!closed) setTimeout(open, Math.min(30000, 1000 * 2 ** ++retry));
    };
  };
  open();
  return () => {
    closed = true;
    ws?.close();
  };
}

/** O doador acompanha o pedido até tocar (SSE). */
export function orderEvents(
  orderId: string,
  onEvent: (status: string, data: unknown) => void,
) {
  if (!API_URL) return () => {};
  const es = new EventSource(
    `${API_URL}/v1/public/orders/${encodeURIComponent(orderId)}/events`,
  );
  es.addEventListener("order", (m) => {
    try {
      const d = JSON.parse(m.data);
      onEvent(d.status, d);
    } catch {
      /* */
    }
  });
  return () => es.close();
}
