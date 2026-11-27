import { QueryClient, useMutation, useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { api } from "./client";

export const queries = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 1000 } },
});
export function useResource<T>(path: string, interval?: number) {
  return useQuery({
    queryKey: [path],
    queryFn: ({ signal }) => api<T>(path, { signal }),
    refetchInterval: interval,
  });
}
export function useAction<T>(fn: (input: T) => Promise<unknown>) {
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queries.invalidateQueries(),
  });
}
export function Feedback({
  error,
  pending,
  children,
}: {
  error?: Error | null;
  pending?: boolean;
  children?: ReactNode;
}) {
  if (error)
    return (
      <p className="aviso erro" role="alert">
        {error.message}
      </p>
    );
  if (pending)
    return (
      <p className="hint" role="status">
        A carregar…
      </p>
    );
  return <>{children}</>;
}
export const change = <T,>(path: string, json: unknown = {}, method = "POST") =>
  api<T>(path, { method, json });
