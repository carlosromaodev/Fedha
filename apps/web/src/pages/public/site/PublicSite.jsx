import React from "react";
import "./site.css";

export default class PublicSite extends React.Component {
  state = {
    page: this.props.page,
    scrolled: false,
    menu: false,
    w: typeof window !== "undefined" ? window.innerWidth : 1440,
    dd: false,
    intro: false,
    introOut: false,
    heroGo: true,
    tI: 0,
    wTab: 0,
    faqOpen: 0,
    faqCat: 0,
    txt: "Bora Kiami! Esse clutch foi brabo demais, abraço do Cazenga 🔥",
    ex: { prem: false, fx: true, prio: true },
    flowI: 0,
  };
  MSGS = [
    {
      name: "Kiami Gamer",
      amt: 500,
      type: "TEXTO · VOZ PADRÃO",
      text: "Boa noite mano, manda um salve pra malta de Viana!",
      dur: 3400,
    },
    {
      name: "Luana",
      amt: 3000,
      type: "VOZ PREMIUM · NZINGA",
      text: "Feliz aniversário DJ Nelo, és o maior!",
      dur: 3000,
      badges: ["PRIORIDADE"],
    },
    {
      name: "Anónimo",
      amt: 8000,
      type: "ÁUDIO GRAVADO · 20 S",
      audio: true,
      dur: 4200,
    },
    {
      name: "Edvaldo",
      amt: 2000,
      type: "TEXTO · EFEITO SONORO",
      text: "Esse clutch foi brabo demais, abraço do Cazenga 🔥",
      dur: 3200,
      badges: ["EFEITO"],
    },
  ];
  kz = (n) => Math.round(n).toLocaleString("de-DE");
  mask = "url(/brand/symbol-hd.png) center/contain no-repeat";
  symEl = (px, c, st) =>
    React.createElement("div", {
      style: Object.assign(
        {
          width: px,
          height: px,
          background: c,
          WebkitMask: this.mask,
          mask: this.mask,
          flex: "none",
        },
        st || {},
      ),
    });
  draw = (w, c, dur = 1.8) => {
    const h = React.createElement;
    const id = "fm" + (this._mid = (this._mid || 0) + 1);
    const mp = (d, k) =>
      h("path", {
        d,
        pathLength: 1,
        fill: "none",
        stroke: "#fff",
        strokeWidth: 30,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        strokeDasharray: "1 2",
        strokeDashoffset: 1,
        style: {
          animation: `fl-${k} ${dur}s cubic-bezier(.45,0,.3,1) forwards`,
        },
      });
    return h(
      "svg",
      {
        viewBox: "0 0 182 179",
        width: w,
        height: w,
        style: { flex: "none", overflow: "visible" },
      },
      h(
        "defs",
        null,
        h(
          "filter",
          { id: id + "f" },
          h("feFlood", { floodColor: c }),
          h("feComposite", { in2: "SourceAlpha", operator: "in" }),
        ),
        h(
          "mask",
          {
            id: id + "m",
            maskUnits: "userSpaceOnUse",
            x: -20,
            y: -20,
            width: 222,
            height: 219,
          },
          mp(
            "M132 138 C128 124 124 112 114 100 C100 84 80 74 56 73 C30 73 9 94 7 122 C6 148 26 170 52 171 C78 172 96 150 108 122 C118 98 128 60 141 8",
            "m1",
          ),
          mp("M141 8 C120 30 100 42 76 49", "a1"),
          mp("M141 8 C144 40 152 62 170 78", "a1"),
        ),
      ),
      h("image", {
        href: "/symbol.png",
        x: 0,
        y: 0,
        width: 182,
        height: 179,
        filter: `url(#${id}f)`,
        mask: `url(#${id}m)`,
      }),
      h("circle", {
        cx: 132,
        cy: 138,
        r: 12,
        fill: c,
        style: {
          transformOrigin: "132px 138px",
          transformBox: "view-box",
          animation: `fl-p1 ${dur}s ease-out forwards`,
        },
      }),
    );
  };
  wave = (n, hgt, c, bw = 4, gap = 3) =>
    React.createElement(
      "div",
      {
        style: {
          display: "flex",
          alignItems: "center",
          gap,
          height: hgt,
          flex: "none",
        },
      },
      Array.from({ length: n }, (_, i) =>
        React.createElement("span", {
          key: i,
          style: {
            width: bw,
            height: "100%",
            borderRadius: bw,
            background: c,
            transformOrigin: "center",
            animation: `fl-wave ${0.45 + ((i * 37) % 50) / 100}s ${(i * 0.07) % 0.5}s ease-in-out infinite alternate`,
          },
        }),
      ),
    );

  preview = (widget, width = 360) =>
    this.props.PreviewComponent ? React.createElement(this.props.PreviewComponent, { widget, width }) : React.createElement("iframe", {
      title: "Demonstração do widget W" + widget,
      loading: "lazy",
      width,
      height: widget === 6 ? 345 : 205,
      src: "/o/demo?w=" + widget + "&c=c3&dest=youtube&vol=0&demo=1",
      style: { maxWidth: "100%", border: 0 },
    });
  AlertDemo = ({ w }) => this.preview(1, w);
  Chat = () => {
    const R = React,
      h = R.createElement;
    const L = [
      ["Nelson", "kkkk esse tiro"],
      ["Joana", "🔥🔥🔥"],
      ["Kiami Gamer", "manda msg em fedha.live/kiami"],
      ["Mauro", "bora bora"],
      ["Luana", "feliz aniversário Nelo!!"],
      ["Paulo K.", "qual é o rank?"],
      ["Edvaldo", "vou mandar áudio 😂"],
      ["Sónia", "Viana presente"],
    ];
    const [n, setN] = R.useState(6);
    R.useEffect(() => {
      const id = setInterval(() => setN((x) => x + 1), 1500);
      return () => clearInterval(id);
    }, []);
    return Array.from({ length: 6 }, (_, k) => {
      const j = n - 6 + k,
        c = L[j % L.length];
      return h(
        "div",
        {
          key: j,
          style: {
            fontSize: 12,
            lineHeight: 1.35,
            color: "#FFFFFF",
            animation: k === 5 ? "fl-rise .4s both" : "none",
          },
        },
        h(
          "b",
          {
            style: {
              color: c[0] === "Kiami Gamer" ? "#C9F25C" : "#9FD3BC",
              fontWeight: 600,
            },
          },
          c[0] + " ",
        ),
        c[1],
      );
    });
  };

  TypeDemo = () => {
    const R = React,
      h = R.createElement,
      self = this;
    const full =
      "Bora Kiami! Esse clutch foi brabo demais, abraço do Cazenga 🔥";
    const [s, setS] = R.useState(0);
    R.useEffect(() => {
      const id = setInterval(
        () => setS((x) => (x + 1) % (full.length + 40)),
        70,
      );
      return () => clearInterval(id);
    }, []);
    const typed = full.slice(0, Math.min(s, full.length)),
      n = [...typed].length,
      price = n === 0 ? 0 : n <= 50 ? 500 : n <= 100 ? 1000 : 2000,
      stage = s < full.length + 8 ? 0 : s < full.length + 22 ? 1 : 2;
    const tot = price + 1000;
    return h(
      "div",
      { style: { display: "flex", flexDirection: "column", height: "100%" } },
      h(
        "div",
        {
          style: {
            height: 50,
            flex: "none",
            background: "#0E5640",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          },
        },
        self.symEl(16, "#C9F25C"),
        h(
          "span",
          {
            style: {
              font: "400 11px 'IBM Plex Mono',monospace",
              color: "#CFE3DA",
            },
          },
          "fedha.live/kiami",
        ),
      ),
      h(
        "div",
        {
          style: {
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            flex: 1,
          },
        },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 10 } },
          h(
            "span",
            {
              style: {
                width: 38,
                height: 38,
                borderRadius: 19,
                background: "#0E5640",
                color: "#C9F25C",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 14,
              },
            },
            "K",
          ),
          h(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: 2 } },
            h(
              "span",
              { style: { fontWeight: 600, fontSize: 14 } },
              "Kiami Gamer",
            ),
            h(
              "span",
              {
                style: {
                  font: "500 9px 'IBM Plex Mono',monospace",
                  color: "#5B6E64",
                  letterSpacing: ".1em",
                },
              },
              "TIKTOK · @kiamigamer",
            ),
          ),
        ),
        h(
          "div",
          {
            style: {
              background: "#FFFFFF",
              borderRadius: 14,
              padding: "10px 12px",
              fontSize: 12.5,
              color: "#5B6E64",
            },
          },
          h(
            "span",
            {
              style: {
                font: "500 9px 'IBM Plex Mono',monospace",
                letterSpacing: ".1em",
              },
            },
            "O TEU NOME",
          ),
          h(
            "div",
            { style: { color: "#10201A", fontSize: 13, marginTop: 3 } },
            "Edvaldo",
          ),
        ),
        h(
          "div",
          {
            style: {
              background: "#FFFFFF",
              borderRadius: 14,
              padding: "10px 12px",
              border:
                stage === 0 ? "2px solid #0E5640" : "2px solid transparent",
              minHeight: 86,
            },
          },
          h(
            "span",
            {
              style: {
                font: "500 9px 'IBM Plex Mono',monospace",
                letterSpacing: ".1em",
                color: "#5B6E64",
              },
            },
            "MENSAGEM · " + n + "/200",
          ),
          h(
            "div",
            { style: { fontSize: 13, lineHeight: 1.4, marginTop: 3 } },
            typed,
            stage === 0
              ? h("span", {
                  style: {
                    display: "inline-block",
                    width: 2,
                    height: 14,
                    background: "#0E5640",
                    verticalAlign: "middle",
                    animation: "fl-blink 1s step-end infinite",
                  },
                })
              : null,
          ),
        ),
        h(
          "div",
          {
            style: {
              display: "grid",
              gridTemplateColumns: "1fr 1fr 2fr",
              gap: 3,
            },
          },
          [500, 1000, 2000].map((v) =>
            h("span", {
              key: v,
              style: {
                height: 5,
                borderRadius: 3,
                background: price >= v ? "#0E5640" : "#DDE5DF",
                transition: "background .3s",
              },
            }),
          ),
        ),
        h(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              fontSize: 12,
              padding: "4px 0",
            },
          },
          h("span", null, "Prioridade na fila"),
          h(
            "span",
            { style: { font: "500 11px 'IBM Plex Mono',monospace" } },
            "+1.000 Kz",
          ),
        ),
        h("span", { style: { flex: 1 } }),
        stage < 2
          ? h(
              "div",
              {
                style: {
                  background: "#10201A",
                  color: "#FFFFFF",
                  borderRadius: 24,
                  padding: "13px 16px",
                  display: "flex",
                  justifyContent: "space-between",
                  fontWeight: 600,
                  fontSize: 14,
                  animation: stage === 1 ? "fl-pulse .5s infinite" : "none",
                },
              },
              h("span", null, "Pagar"),
              h(
                "span",
                {
                  style: {
                    fontFamily: "'IBM Plex Mono',monospace",
                    color: "#C9F25C",
                  },
                },
                self.kz(tot) + " Kz",
              ),
            )
          : h(
              "div",
              {
                style: {
                  background: "#C9F25C",
                  color: "#10201A",
                  borderRadius: 24,
                  padding: "13px 16px",
                  textAlign: "center",
                  fontWeight: 600,
                  fontSize: 14,
                  animation: "fl-in .4s both",
                },
              },
              "Pago · a tocar na live",
            ),
      ),
    );
  };

  GoalDemo = ({ w }) => this.preview(2, w);
  RankDemo = ({ w }) => this.preview(3, w);
  Ticker = () => this.preview(4);
  stripe = (words, rev, big) => {
    const h = React.createElement;
    const seq = [...words, ...words, ...words, ...words].map((w, i) =>
      h(
        "span",
        {
          key: i,
          style: {
            display: "inline-flex",
            alignItems: "center",
            gap: 26,
            padding: big ? "18px 26px" : "12px 22px",
            fontSize: big ? 26 : 18,
            fontWeight: 700,
            letterSpacing: "-.02em",
            whiteSpace: "nowrap",
            textTransform: "uppercase",
          },
        },
        w,
        this.symEl(big ? 20 : 14, "#0E5640"),
      ),
    );
    return h(
      "div",
      {
        style: {
          display: "flex",
          width: "max-content",
          animation: `${rev ? "fl-marqr" : "fl-marq"} ${big ? 40 : 55}s linear infinite`,
        },
      },
      seq,
    );
  };

  componentDidMount() {
    this._r = () => this.setState({ w: window.innerWidth });
    this._s = () => {
      const s = window.scrollY > 260;
      if (s !== this.state.scrolled) this.setState({ scrolled: s });
    };
    window.addEventListener("resize", this._r);
    window.addEventListener("scroll", this._s, { passive: true });
    if ((this.props.showIntro ?? false) && !this._noIntro) {
      this._t1 = setTimeout(
        () => this.setState({ introOut: true, heroGo: true }),
        2300,
      );
      this._t2 = setTimeout(() => this.setState({ intro: false }), 3200);
    } else this.setState({ intro: false, heroGo: true });
    this._ti = setInterval(
      () => this.setState((s) => ({ tI: (s.tI + 1) % 5 })),
      5000,
    );
    this._fi = setInterval(
      () => this.setState((s) => ({ flowI: (s.flowI + 1) % 5 })),
      1600,
    );
    setTimeout(() => this.bindReveal(), 60);
  }
  componentWillUnmount() {
    window.removeEventListener("resize", this._r);
    window.removeEventListener("scroll", this._s);
    clearTimeout(this._t1);
    clearTimeout(this._t2);
    clearInterval(this._ti);
    clearInterval(this._fi);
    this._io && this._io.disconnect();
  }
  componentDidUpdate() {
    if (this._lastPage !== this.state.page) {
      const first = this._lastPage == null;
      this._lastPage = this.state.page;
      if (!first) {
        window.scrollTo(0, 0);
        setTimeout(() => this.bindReveal(), 60);
      }
    }
  }
  bindReveal() {
    const reduce = this.props.reduceMotion ?? false;
    if (!this._io)
      this._io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (!e.isIntersecting) return;
            const el = e.target;
            this._io.unobserve(el);
            if (el.dataset.rv != null)
              el.animate(
                [
                  { opacity: 0, transform: "translateY(48px)" },
                  { opacity: 1, transform: "none" },
                ],
                {
                  duration: 900,
                  delay: (+el.dataset.rv || 0) * 120,
                  easing: "cubic-bezier(.2,.8,.2,1)",
                  fill: "forwards",
                },
              );
            if (el.dataset.count != null) {
              const to = +el.dataset.count,
                t0 = performance.now();
              const st = (n) => {
                const k = Math.min(1, (n - t0) / 1400);
                el.textContent = Math.round(
                  to * (1 - Math.pow(1 - k, 3)),
                ).toLocaleString("de-DE");
                if (k < 1) requestAnimationFrame(st);
              };
              requestAnimationFrame(st);
            }
          }),
        { threshold: 0.15 },
      );
    document
      .querySelectorAll(
        "[data-rv]:not([data-rvb]),[data-count]:not([data-rvb])",
      )
      .forEach((el) => {
        el.setAttribute("data-rvb", "1");
        if (reduce) {
          if (el.dataset.count != null)
            el.textContent = (+el.dataset.count).toLocaleString("de-DE");
          return;
        }
        if (el.dataset.rv != null) el.style.opacity = 0;
        this._io.observe(el);
      });
  }

  renderVals() {
    const S = this.state,
      h = React.createElement,
      go = (p) => () => {
        if (this.props.presentationOnly) this.setState({ menu: false, dd: false });
        this.props.navigate(p === "inicio" ? "/" : "/" + p);
      };
    const desk = S.w >= 980,
      P = S.page,
      inicio = P === "inicio";
    const navC = {};
    ["inicio", "canal", "taxas", "sobre", "ajuda"].forEach(
      (k) => (navC[k] = "#FFFFFF"),
    );
    const curKey = ["mensagens", "widgets"].includes(P) ? "canal" : P;
    navC[curKey] = "#C9F25C";
    const ddItems = [
      ["MSG", "Mensagens", "Texto lido por voz no ecrã da live", "mensagens"],
      ["ÁUD", "Áudio gravado", "A voz do espectador, até 30 s", "mensagens"],
      ["W1", "Alertas", "O talão Fedha por cima do vídeo", "widgets"],
      ["W2", "Metas", "Barra de progresso com celebração", "widgets"],
      ["W3", "Ranking", "Top da live, do dia e do mês", "widgets"],
      ["♪", "Player", "Som numa coluna, sem widget", "widgets"],
    ].map(([k, t, d, p]) => ({ k, t, d, go: go(p) }));
    // calculator
    const txt = S.txt,
      n = [...txt].length,
      blocked = /(https?:|www\.|\.com|@\w+\.|\b\d{9}\b|\+244)/i.test(txt);
    const info = this.props.platform;
    const pricing = info?.defaultPricing;
    const textTiers = pricing?.textTiers ?? [];
    const activeTier = textTiers.find((t) => n <= t.maxChars);
    const enabledExtras = [
      [
        "prem",
        "Voz premium",
        pricing?.premiumVoicePrice,
        pricing?.premiumEnabled,
      ],
      ["fx", "Efeito sonoro", pricing?.effectPrice, pricing?.effectsEnabled],
      [
        "prio",
        "Prioridade na fila",
        pricing?.priorityPrice,
        pricing?.priorityEnabled,
      ],
    ].filter((x) => x[3]);
    const total =
      activeTier && n
        ? Math.max(
            pricing.minAmount,
            activeTier.price +
              enabledExtras.reduce(
                (sum, [key, , price]) => sum + (S.ex[key] ? price : 0),
                0,
              ),
          )
        : 0;
    const moneyText = (value) => this.kz(value) + " Kz";
    const extras = enabledExtras.map(([k, nn, price]) => ({
      n: nn,
      p: "+" + moneyText(price),
      toggle: () => this.setState((s) => ({ ex: { ...s.ex, [k]: !s.ex[k] } })),
      track: S.ex[k] ? "#C9F25C" : "#2A7A5E",
      knob: S.ex[k] ? 24 : 4,
      kc: S.ex[k] ? "#10201A" : "#FFFFFF",
    }));
    const tiers = textTiers.map((t, i) => ({
      c: activeTier === t ? "#C9F25C" : "#2A7A5E",
      tc: activeTier === t ? "#C9F25C" : "#8FA39A",
      l:
        (i ? textTiers[i - 1].maxChars + 1 : 1) +
        "–" +
        t.maxChars +
        " · " +
        moneyText(t.price),
    }));
    const priceRows = [
      ...textTiers.map((t) => [
        "Texto até " + t.maxChars + " caracteres",
        t.price,
        t === activeTier,
      ]),
      ...enabledExtras.map(([k, label, price]) => [label, price, S.ex[k]]),
      ...(pricing?.audioTiers ?? []).map((t) => [
        "Áudio até " + t.seconds + " s",
        t.price,
        false,
      ]),
    ].map(([a, price, hl]) => ({
      a,
      b: moneyText(price),
      hl: hl ? "#0E5640" : "transparent",
      c: hl ? "#C9F25C" : "#FFFFFF",
      w: hl ? 600 : 400,
    }));
    const fee = info?.platformFeePercent;
    const net = fee == null ? null : 10000 - Math.round((10000 * fee) / 100);
    // testimonials
    const T = [
      [
        "Kiami Gamer",
        "Free Fire · TikTok",
        this.props.presentationOnly ? "A malta envia uma mensagem, a voz lê e eu continuo a jogar." : "Antes era print de transferência no chat. Agora a malta manda, a voz lê e eu continuo a jogar. O levantamento cai na conta sem stress.",
      ],
      [
        "Luana Plays",
        "FIFA · YouTube",
        "Os áudios gravados são a melhor parte da live. A malta grava parabéns, piadas, desafios. O chat explode.",
      ],
      [
        "DJ Nelo",
        "Sets ao vivo · TikTok",
        "Ligo o Player à coluna e as mensagens tocam por cima do set. Ninguém vê o meu número, ninguém vê o meu IBAN.",
      ],
      [
        "Mano Zé TV",
        "Conversa · Instagram",
        "Configurei no CameraFi em dez minutos. A meta no ecrã fez a malta apoiar mais do que eu esperava.",
      ],
      [
        "Edvaldo Joga",
        "Kick e YouTube",
        this.props.presentationOnly ? "Acompanho as mensagens e os valores de cada live." : "Taxa clara, saldo pendente 48 h e depois está disponível. Sei sempre quanto vou receber.",
      ],
    ];
    const per = desk ? 3 : 1,
      maxI = 5 - per,
      ti = Math.min(S.tI, maxI);
    const testi = T.map((q, i) => {
      const dark = i % 2 === 0;
      return {
        n: q[0],
        p: q[1],
        q: q[2],
        i: q[0][0],
        bg: dark ? "#0E5640" : "#FFFFFF",
        fg: dark ? "#FFFFFF" : "#10201A",
        star: dark ? "#C9F25C" : "#0E5640",
        line: dark ? "#2A7A5E" : "#DDE5DF",
        op: i >= ti && i < ti + per ? 1 : 0.35,
      };
    });
    // widgets tabs
    const WT = [
      {
        n: "W1 Alerta",
        k: "W1 · ALERTA DE MENSAGEM",
        t: "O talão Fedha no ecrã.",
        x: "Nome, valor, tipo e texto completo. A voz lê e a palavra que está a ser lida acende. Nunca sai antes de o som acabar.",
        rows: [
          ["Normal", "até 999 Kz"],
          ["Destaque · brilho", "1.000 a 4.999 Kz"],
          ["Super · confettis e +2 s", "a partir de 5.000 Kz"],
        ],
        where: ["OBS", "TIKTOK LIVE STUDIO", "CAMERAFI", "PRISM", "FLUTUANTE"],
        demo: () => h(this.AlertDemo, { w: 380 }),
      },
      {
        n: "W2 Meta",
        k: "W2 · META DE DOAÇÃO",
        t: "A malta enche a barra.",
        x: "Título, valor atual, objetivo e percentagem. Quando entra dinheiro, a barra avança e o valor flutua. Aos 100%, celebração de 3 s.",
        rows: [
          ["Barra larga", "PC horizontal"],
          ["Cartão compacto", "TikTok e telemóvel"],
          ["Sem meta ativa", "invisível"],
        ],
        where: ["OBS", "TIKTOK LIVE STUDIO", "CAMERAFI"],
        demo: () => h(this.GoalDemo, { w: 400, dark: true }),
      },
      {
        n: "W3 Ranking",
        k: "W3 · RANKING",
        t: "Quem apoia mais, aparece.",
        x: "Top 5 da live, do dia ou do mês. Quando alguém sobe, as linhas trocam de lugar com movimento.",
        rows: [
          ["Top 5", "PC horizontal"],
          ["Top 3", "vertical e telemóvel"],
          ["Novo 1.º lugar", "destaque de 2 s"],
        ],
        where: ["OBS", "TIKTOK LIVE STUDIO", "CAMERAFI"],
        demo: () => h(this.RankDemo, { n: 5, w: 400 }),
      },
      {
        n: "W4 Últimas",
        k: "W4 · ÚLTIMAS MENSAGENS",
        t: "O que a malta disse.",
        x: "As últimas 5 mensagens com nome e valor. No vertical vira uma faixa de texto corrido, a velocidade constante.",
        rows: [
          ["Lista das últimas 5", "PC horizontal"],
          ["Ticker", "TikTok e telemóvel"],
        ],
        where: ["OBS", "TIKTOK LIVE STUDIO", "CAMERAFI"],
        demo: () => h(this.Ticker),
      },
      {
        n: "W5 QR code",
        k: "W5 · QR CODE",
        t: "Aponta e manda.",
        x: "QR para fedha.live/kiami com chamada editável. Um pulso suave a cada 30 s. Desliga-se sozinho no TikTok e no Instagram, que não permitem QR.",
        rows: [
          ["Destinos", "YouTube, Twitch, Kick, Facebook"],
          ["TikTok e Instagram", "desligado"],
        ],
        where: ["OBS · PC HORIZONTAL"],
        demo: () => this.preview(5, 400),
      },
      {
        n: "W6 Combinado",
        k: "W6 · COMBINADO",
        t: "Uma camada, tudo junto.",
        x: "Alerta em cima e meta em baixo numa só camada, porque as apps de câmara aceitam poucas camadas web. Sem alerta, só a meta fica visível.",
        rows: [
          ["Pensado para", "CameraFi e PRISM"],
          ["Camadas web no PRISM", "até 4"],
        ],
        where: ["CAMERAFI", "PRISM"],
        demo: () => this.preview(6, 400),
      },
    ];
    const wI = S.wTab,
      wCur = WT[wI];
    // faq
    const FQ = [
      [
        0,
        "Preciso de instalar alguma app?",
        "Não. A Fedha LIVE funciona no navegador. Os widgets são links que colas no programa de transmissão e o Player abre em qualquer telemóvel.",
      ],
      [
        0,
        "Funciona no TikTok pelo telemóvel?",
        "Sim, com o CameraFi Live ou o PRISM Live Studio, que mostram a página do widget por cima da câmara. Se fazes live só pela app do TikTok, usa o Player para tocar o som numa coluna.",
      ],
      [
        1,
        "Como é que a malta paga?",
        "Com Multicaixa Express (aprova na app) ou Referência Multicaixa no ATM ou homebanking. Não precisa de criar conta.",
      ],
      [
        1,
        "Posso recusar uma mensagem?",
        "Não. Depois do pagamento, a mensagem toca automaticamente. O controlo é feito antes, pelos filtros: links, emails, telefones, insultos e as tuas palavras proibidas são bloqueados e nunca cobrados.",
      ],
      [
        2,
        "Quando posso levantar o dinheiro?",
        "O valor líquido fica pendente 48 h e depois passa a disponível. Levantas para IBAN ou Multicaixa Express, com uma taxa de 300 Kz por pedido.",
      ],
      [
        2,
        "E se a mensagem não tocar?",
        "Se houver falha técnica, a mensagem é marcada e o doador é reembolsado. É o único caso de reembolso.",
      ],
      [
        3,
        "Os meus dados ficam visíveis?",
        "Não. O espectador só vê o teu nome público e o link. Número de telefone, IBAN e documentos ficam só com a equipa de Compliance.",
      ],
    ];
    const faq = FQ.filter((f) => S.faqCat === 4 || f[0] === S.faqCat).map(
      (f, i) => {
        const open = S.faqOpen === i;
        return {
          q: f[1],
          a: f[2],
          open,
          toggle: () => this.setState({ faqOpen: open ? -1 : i }),
          bg: open ? "#10201A" : "transparent",
          fg: open ? "#C9F25C" : "#10201A",
          rot: open ? "45deg" : "0deg",
        };
      },
    );
    const faqCats = [
      "Começar",
      "Pagamentos",
      "Dinheiro",
      "Segurança",
      "Todas",
    ].map((c, i) => ({
      n: c,
      go: () => this.setState({ faqCat: i, faqOpen: 0 }),
      bg: S.faqCat === i ? "#10201A" : "transparent",
      fg: S.faqCat === i ? "#FFFFFF" : "#10201A",
    }));
    const SUB = {
      mensagens: {
        label: "Mensagens",
        crumb: "MENSAGENS",
        h1: "A tua voz",
        h2: "na live dele.",
        p: "Texto lido por voz, voz premium ou um áudio gravado por ti. Tudo aparece no ecrã da live logo após o pagamento.",
        bg: "#0E5640",
        mark: "#13684C",
      },
      widgets: {
        label: "Widgets",
        crumb: "WIDGETS",
        h1: "Seis camadas.",
        h2: "Um link cada.",
        p: "Copias o link no painel e colas no OBS, no TikTok LIVE Studio, no CameraFi ou no PRISM. Fundo transparente, letra grande, legível mesmo em vídeo comprimido.",
        bg: "#0A1F17",
        mark: "#12291F",
      },
      taxas: {
        label: "Taxas",
        crumb: "TAXAS",
        h1: "Sem mensalidade.",
        h2: fee == null ? "Taxas por mensagem." : fee + "% por mensagem.",
        p: "A Fedha retém 10% de cada mensagem. O resto é teu: fica pendente 48 h e depois disponível para levantar.",
        bg: "#0E5640",
        mark: "#13684C",
      },
      sobre: {
        label: "Quem somos",
        crumb: "QUEM SOMOS",
        h1: "Feito em Luanda,",
        h2: "para lives.",
        p: "Somos uma equipa angolana a construir a forma mais simples de apoiar quem faz live: pagar em Kwanza e ser ouvido.",
        bg: "#0A1F17",
        mark: "#12291F",
      },
      ajuda: {
        label: "Ajuda",
        crumb: "AJUDA",
        h1: "Perguntas",
        h2: "frequentes.",
        p: "Respostas rápidas para começar, receber e levantar. Se não encontrares, abre um pedido de suporte.",
        bg: "#0E5640",
        mark: "#13684C",
      },
    };
    const demoBox = (el) => el;
    return {
      introOn: S.intro,
      introY: S.introOut ? "-100%" : "0",
      introMark: S.intro ? this.draw(120, "#C9F25C") : null,
      hdrBg: inicio && !S.scrolled ? "rgba(10,31,23,0)" : "rgba(10,31,23,.92)",
      hdrLine: inicio && !S.scrolled ? "transparent" : "#1E3F31",
      hdrLogoOp: 1,
      hdrLogoY: "0",
      isDesk: desk,
      isMob: !desk,
      showMenu: !desk && S.menu,
      toggleMenu: () => this.setState((s) => ({ menu: !s.menu })),
      burger1: S.menu ? "translateY(3.5px) rotate(45deg)" : "none",
      burger2: S.menu ? "translateY(-3.5px) rotate(-45deg)" : "none",
      ddOpen: S.dd,
      ddOn: () => this.setState({ dd: true }),
      ddOff: () => this.setState({ dd: false }),
      ddRot: S.dd ? "180deg" : "0deg",
      ddItems,
      navC,
      mobNav: [
        ["Início", "inicio"],
        ["Mensagens", "mensagens"],
        ["Widgets", "widgets"],
        [this.props.presentationOnly ? "Como funciona" : "Taxas", "taxas"],
        [this.props.presentationOnly ? "Integrações" : "Quem somos", "sobre"],
        [this.props.presentationOnly ? "Lançamento" : "Ajuda", "ajuda"],
      ].map(([l, p]) => ({ label: l, go: go(p) })),
      goInicio: go("inicio"),
      goMensagens: go("mensagens"),
      goWidgets: go("widgets"),
      goTaxas: go("taxas"),
      goSobre: go("sobre"),
      goAjuda: go("ajuda"),
      isInicio: inicio,
      isSub: !inicio,
      sub: SUB[P] || SUB.mensagens,
      isMensagens: P === "mensagens",
      isWidgets: P === "widgets",
      isTaxas: P === "taxas",
      isSobre: P === "sobre",
      isAjuda: P === "ajuda",
      heroGo: S.heroGo,
      sobreWave: this.wave(22, 56, "#C9F25C", 5, 4),
      heroWave: this.wave(9, ".5em", "#C9F25C", 7, 5),
      rings: h(
        "div",
        {
          style: {
            position: "absolute",
            left: "50%",
            top: "58%",
            pointerEvents: "none",
          },
        },
        [0, 1, 2].map((k) =>
          h("span", {
            key: k,
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              width: 560,
              height: 560,
              borderRadius: "50%",
              border: "2px solid rgba(201,242,92,.5)",
              animation: `fl-ring 4.5s ${k * 1.5}s ease-out infinite`,
            },
          }),
        ),
      ),
      heroAlert: h(this.AlertDemo, { w: desk ? 340 : 270 }),
      stageH: desk ? "clamp(480px,56vw,720px)" : "clamp(380px,112vw,585px)",
      imgH: desk ? "94%" : "68%",
      imgML: desk ? "-38%" : "-52%",
      alertTop: desk ? "4%" : "0",
      todayBottom: desk ? "14%" : "6%",
      heroToday: h(
        "div",
        {
          style: {
            background: "#FFFFFF",
            color: "#10201A",
            borderRadius: 20,
            padding: "14px 18px",
            display: "flex",
            flexDirection: "column",
            gap: 4,
            boxShadow: "0 20px 40px rgba(0,0,0,.35)",
          },
        },
        h(
          "span",
          {
            style: {
              font: "500 10px 'IBM Plex Mono',monospace",
              letterSpacing: ".12em",
              color: "#5B6E64",
            },
          },
          "EXEMPLO DE LIVE",
        ),
        h(
          "span",
          { style: { fontSize: 28, fontWeight: 700, letterSpacing: "-.05em" } },
          "38.500 Kz",
        ),
        h(
          "span",
          {
            style: {
              font: "500 11px 'IBM Plex Mono',monospace",
              color: "#0E5640",
            },
          },
          "21 mensagens",
        ),
      ),
      stageRef: (el) => {
        this._stage = el;
      },
      onParallax: (e) => {
        if (!this._stage || (this.props.reduceMotion ?? false)) return;
        const r = this._stage.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width - 0.5,
          y = (e.clientY - r.top) / r.height - 0.5;
        this._stage.querySelectorAll("[data-px]").forEach((el) => {
          const k = +el.dataset.px;
          el.style.transform = `translate(${x * k}px,${y * k}px)`;
        });
      },
      stripeA: this.stripe(
        ["TikTok", "YouTube", "Kwanza", "Voz", "Áudio", "Metas", "Ranking"],
        true,
        false,
      ),
      stripeB: this.stripe(
        ["Manda", "Toca", "Ganha", "Multicaixa Express", "Referência"],
        false,
        true,
      ),
      feats: [
        [
          "01",
          "Alertas com voz na tua live",
          "A mensagem aparece no ecrã e é lida em voz alta. Se for áudio gravado, toca a voz de quem enviou.",
        ],
        [
          "02",
          "Liga em minutos",
          "Um link para o OBS, o TikTok LIVE Studio, o CameraFi ou o PRISM. Sem instalar nada.",
        ],
        [
          "03",
          "Os teus dados ficam contigo",
          "Ninguém vê o teu número nem o teu IBAN. A Fedha trata do pagamento e do levantamento.",
        ],
      ].map((f, i) => ({ n: f[0], t: f[1], d2: f[2], d: i })),
      stats: [
        [
          fee ?? 0,
          "%",
          "Fica com a Fedha. O resto é teu.",
          "#0E5640",
          "#FFFFFF",
        ],
        [
          info?.retentionHours ?? 0,
          " h",
          "Até o valor ficar disponível para levantar.",
          "#C9F25C",
          "#10201A",
        ],
        [
          200,
          "",
          "Caracteres por mensagem, lida em voz alta.",
          "#FFFFFF",
          "#10201A",
        ],
        [
          6,
          "",
          "Plataformas: TikTok, YouTube, Instagram, Kick, Twitch, Facebook.",
          "#10201A",
          "#FFFFFF",
        ],
      ].map((s, i) => ({
        v: s[0],
        suf: s[1],
        l: s[2],
        bg: s[3],
        fg: s[4],
        d: i,
      })),
      monAlert: h(this.AlertDemo, { w: 380, start: 1 }),
      monScale: desk ? 1 : Math.max(0.5, Math.min(1, (S.w - 60) / 640)),
      chat: h(this.Chat),
      typeDemo: h(this.TypeDemo),
      phoneOverlap: desk ? -110 : 0,
      how: [
        [
          "01",
          "CONFIGURAR",
          "Configura",
          "Cria a página, define os preços e cola o link do widget no programa de transmissão.",
          [
            ["fedha.live/kiami", "PRONTO", "#C9F25C"],
            ["W1 Alerta · OBS", "LIGADO", "#C9F25C"],
            ["Player · coluna", "LIGADO", "#C9F25C"],
          ],
        ],
        [
          "02",
          "PAGAR E TOCAR",
          "Pagamento e alerta",
          "O espectador paga em Kwanza e a mensagem toca na live, sem aprovação.",
          [
            ["Edvaldo · Multicaixa", "2.500 Kz", "#FFFFFF"],
            ["Pagamento", "CONFIRMADO", "#C9F25C"],
            ["Na fila", "2.º", "#FFFFFF"],
          ],
        ],
        [
          "03",
          this.props.presentationOnly ? "LIQUIDAÇÃO" : "LEVANTAR",
          this.props.presentationOnly ? "Acompanha os teus recebimentos" : "Carteira e levantamento",
          this.props.presentationOnly ? "O modelo de liquidação e o parceiro de pagamentos serão confirmados no lançamento." : "O líquido fica pendente 48 h e depois disponível para levantar para IBAN ou Multicaixa Express.",
          this.props.presentationOnly ? [
            ["Mensagens", "EXEMPLO", "#FFFFFF"],
            ["Liquidação", "EM PREPARAÇÃO", "#8FA39A"],
            ["Pagamentos", "INATIVOS", "#8FA39A"],
          ] : [
            ["Disponível", "184.320 Kz", "#FFFFFF"],
            ["Pendente · 48 h", "46.800 Kz", "#8FA39A"],
            ["Taxa de levantamento", "300 Kz", "#8FA39A"],
          ],
        ],
      ].map((c, i) => ({
        n: c[0],
        k: c[1],
        t: c[2],
        x: c[3],
        rows: c[4].map((r) => ({ a: r[0], b: r[1], c: r[2] })),
        d: i,
      })),
      canal: [
        {
          k: "W1 · ALERTAS",
          t: "Alertas com voz",
          x: "Três níveis por valor. O super tem confettis e fica mais tempo.",
          bg: "#10201A",
          fg: "#FFFFFF",
          demo: h(
            "div",
            { style: { transform: "scale(.78)", width: 330 } },
            h(this.AlertDemo, { w: 330, start: 2 }),
          ),
          go: go("widgets"),
          d: 0,
        },
        {
          k: "W2 · METAS",
          t: "Metas",
          x: "A barra avança quando entra dinheiro. Aos 100%, celebração.",
          bg: "#FFFFFF",
          fg: "#10201A",
          demo: h(this.GoalDemo, { w: 300 }),
          go: go("widgets"),
          d: 1,
        },
        {
          k: "W3 · RANKING",
          t: "Ranking",
          x: "Quem apoia mais aparece no ecrã. As linhas trocam de lugar.",
          bg: "#0E5640",
          fg: "#FFFFFF",
          demo: h(this.RankDemo, { n: 3, w: 300 }),
          go: go("widgets"),
          d: 2,
        },
        {
          k: "PLAYER",
          t: "Player",
          x: "Live só pela app? O som sai pela coluna Bluetooth.",
          bg: "#FFFFFF",
          fg: "#10201A",
          demo: h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 16 } },
            h(
              "div",
              {
                style: {
                  width: 86,
                  height: 86,
                  borderRadius: 43,
                  background: "#0E5640",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  animation: "fl-pulse 1.6s ease-in-out infinite",
                },
              },
              this.wave(5, 34, "#C9F25C", 5, 4),
            ),
            h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 4 } },
              h(
                "span",
                {
                  style: {
                    font: "500 10px 'IBM Plex Mono',monospace",
                    letterSpacing: ".12em",
                    color: "#5B6E64",
                  },
                },
                "A TOCAR",
              ),
              h("span", { style: { fontWeight: 600 } }, "Luana · 500 Kz"),
            ),
          ),
          go: go("widgets"),
          d: 3,
        },
      ],
      integ: [
        ["OBS Studio · Streamlabs", "PC · YOUTUBE, TWITCH, KICK"],
        ["TikTok LIVE Studio", "PC · VERTICAL"],
        ["CameraFi Live", "ANDROID · CÂMARA"],
        ["PRISM Live Studio", "TELEMÓVEL · ATÉ 4 CAMADAS"],
        ["Player Fedha", "SÓ ÁUDIO · COLUNA"],
      ].map((g) => ({ a: g[0], b: g[1] })),
      orbit: [
        "OBS",
        "TikTok LIVE Studio",
        "CameraFi",
        "PRISM",
        "Streamlabs",
        "YouTube",
      ].map((nn, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const rr = desk ? 50 : 36;
        return {
          n: nn,
          x: 50 + Math.cos(a) * rr,
          y: 50 + Math.sin(a) * rr,
          fs: desk ? 14 : 12,
          pd: desk ? "10px 16px" : "7px 11px",
          bg: i % 2 ? "#FFFFFF" : "#C9F25C",
          fg: "#10201A",
        };
      }),
      testi,
      tW: desk ? "calc((100% - 36px) / 3)" : "100%",
      tX: desk
        ? `calc(${-ti} * ((100% - 36px) / 3 + 18px))`
        : `calc(${-ti} * (100% + 18px))`,
      tPrev: () =>
        this.setState((s) => ({ tI: Math.max(0, Math.min(s.tI, maxI) - 1) })),
      tNext: () =>
        this.setState((s) => ({
          tI: Math.min(s.tI, maxI) >= maxI ? 0 : s.tI + 1,
        })),
      tDots: Array.from({ length: maxI + 1 }, (_, i) => ({
        w: i === ti ? 32 : 8,
        c: i === ti ? "#10201A" : "#C5D0C9",
        go: () => this.setState({ tI: i }),
      })),
      kinds: [
        {
          k: "TEXTO",
          price: "DESDE 500 KZ",
          t: "Voz padrão",
          x: "Até 200 caracteres, lidos em voz alta. O preço muda com o tamanho.",
          bg: "#FFFFFF",
          fg: "#10201A",
          demo: h(
            "div",
            { style: { fontSize: 22, fontWeight: 300, lineHeight: 1.35 } },
            '"Boa noite mano, manda um salve pra malta de Viana!"',
          ),
          d: 0,
        },
        {
          k: "VOZ PREMIUM",
          price: "+1.000 KZ",
          t: "Nzinga, Kito e mais",
          x: "Vozes mais naturais. Ouves um exemplo antes de escolher.",
          bg: "#0E5640",
          fg: "#FFFFFF",
          demo: h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 16 } },
            h(
              "span",
              {
                style: {
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  background: "#C9F25C",
                  color: "#10201A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                },
              },
              "▶",
            ),
            this.wave(16, 48, "#C9F25C", 5, 4),
          ),
          d: 1,
        },
        {
          k: "ÁUDIO GRAVADO",
          price: "DESDE 5.000 KZ",
          t: "A tua própria voz",
          x: "Gravas até 10, 20 ou 30 segundos. Escolhes a duração antes de gravar.",
          bg: "#C9F25C",
          fg: "#10201A",
          demo: h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 14 } },
            h("span", {
              style: {
                width: 64,
                height: 64,
                borderRadius: 32,
                background: "#B23A28",
                boxShadow: "0 0 0 8px rgba(178,58,40,.2)",
                animation: "fl-pulse 1.2s infinite",
              },
            }),
            h(
              "span",
              { style: { font: "500 30px 'IBM Plex Mono',monospace" } },
              "00:12",
            ),
          ),
          d: 2,
        },
      ],
      flow: [
        [
          "Escreve ou grava",
          "FILTROS",
          "Links, telefones e palavras proibidas são bloqueados aqui.",
        ],
        ["Paga", "MULTICAIXA", "Aprova na app ou paga a referência."],
        ["Entra na fila", "AUTOMÁTICO", "Com prioridade, passa à frente."],
        ["Toca na live", "VOZ + ECRÃ", "O alerta só sai quando o som acaba."],
        ["Recibo", "PARTILHAR", "Descarregas o recibo ou partilhas."],
      ].map((f, i) => ({
        t: f[0],
        k: f[1],
        x: f[2],
        op: i === S.flowI ? 1 : 0.45,
      })),
      flowDot: 8 + S.flowI * 19,
      extrasInfo: [
        [
          "+500 Kz",
          "Efeito sonoro",
          "Moeda a cair, batida de kuduro e outros, antes da mensagem.",
        ],
        [
          "+1.000 Kz",
          "Prioridade na fila",
          "A tua mensagem passa à frente das outras.",
        ],
        [
          "+1.000 Kz",
          "Voz premium",
          "Uma voz mais natural para ler o teu texto.",
        ],
        ["Grátis", "Enviar como anónimo", "O teu nome não aparece no ecrã."],
      ].map((e, i) => ({ p: e[0], t: e[1], x: e[2], d: i })),
      wTabs: WT.map((w, i) => ({
        n: w.n,
        go: () => this.setState({ wTab: i }),
        bg: i === wI ? "#C9F25C" : "transparent",
        fg: i === wI ? "#10201A" : "#FFFFFF",
        line: i === wI ? "#C9F25C" : "#2A7A5E",
      })),
      wCur: {
        k: wCur.k,
        t: wCur.t,
        x: wCur.x,
        rows: wCur.rows.map((r) => ({ a: r[0], b: r[1] })),
        where: wCur.where,
      },
      wDemo: h(
        "div",
        {
          key: wI,
          style: {
            animation: "fl-in .5s both",
            width: "100%",
            display: "flex",
            justifyContent: "center",
          },
        },
        this.preview(wI + 1, 400),
      ),
      txt,
      onTxt: (e) => this.setState({ txt: e.target.value.slice(0, 200) }),
      calcCount: n,
      calcCountC: n > 180 ? "#FFD9D2" : "#CFE3DA",
      calcBorder: blocked ? "#FF8A75" : "#2A7A5E",
      calcBlocked: blocked,
      tiers,
      extras,
      calcTotal: pricing ? this.kz(blocked ? 0 : total) : "—",
      calcNet: pricing
        ? this.kz(blocked ? 0 : total - Math.round((total * fee) / 100))
        : "—",
      priceRows,
      money: [
        [
          "O ESPECTADOR PAGA",
          "10.000 Kz",
          "Áudio gravado de 30 s, com Multicaixa Express.",
          "#FFFFFF",
          "#10201A",
        ],
        [
          fee == null ? "COMISSÃO" : "COMISSÃO · " + fee + "%",
          net == null ? "—" : moneyText(10000 - net),
          "Pagamento, voz, filtros e segurança.",
          "#12291F",
          "#FFFFFF",
        ],
        [
          "PENDENTE",
          net == null ? "—" : moneyText(net),
          "O saldo fica reservado durante " +
            (info?.retentionHours ?? "—") +
            " horas.",
          "#0E5640",
          "#FFFFFF",
        ],
        [
          "LEVANTAS",
          net == null ? "—" : moneyText(net - info.withdrawalFee),
          "Para IBAN ou Multicaixa Express, após a taxa de levantamento.",
          "#C9F25C",
          "#10201A",
        ],
      ].map((m, i) => ({
        k: m[0],
        v: m[1],
        x: m[2],
        bg: m[3],
        fg: m[4],
        d: i,
      })),
      values: [
        [
          "01",
          "Feito para lives",
          "Não somos uma carteira nem uma rede social. Fazemos uma coisa: pôr o apoio da malta no ecrã e no som.",
          "#0E5640",
          "#FFFFFF",
        ],
        [
          "02",
          "Kwanza, sem voltas",
          "Paga-se com Multicaixa Express ou Referência. Sem cartão, sem conta.",
          "#C9F25C",
          "#10201A",
        ],
        [
          "03",
          "Privacidade primeiro",
          "O espectador nunca vê o teu número nem o teu IBAN. Documentos só para Compliance.",
          "#10201A",
          "#FFFFFF",
        ],
      ].map((v, i) => ({
        n: v[0],
        t: v[1],
        x: v[2],
        bg: v[3],
        fg: v[4],
        d: i,
      })),
      faq,
      faqCats,
      ctaMark: h(
        "div",
        { style: { animation: "fl-bob 4s ease-in-out infinite" } },
        this.symEl(84, "#0E5640"),
      ),
      footCols: [
        {
          t: "PARA O TEU CANAL",
          items: [
            ["Mensagens", "mensagens"],
            ["Widgets", "widgets"],
            ["Metas", "widgets"],
            ["Player", "widgets"],
          ],
        },
        {
          t: "PLATAFORMA",
          items: [
            [this.props.presentationOnly ? "Como funciona" : "Taxas", "taxas"],
            [this.props.presentationOnly ? "Integrações" : "Quem somos", "sobre"],
            [this.props.presentationOnly ? "Lançamento" : "Ajuda", "ajuda"],
            ...(this.props.presentationOnly ? [] : [["Segurança", "ajuda"]]),
          ],
        },
        {
          t: this.props.presentationOnly ? "PRÉ-LANÇAMENTO" : "LEGAL",
          items: this.props.presentationOnly ? [["Em breve", "ajuda"]] : [
            ["Termos e condições", "ajuda"],
            ["Política de privacidade", "ajuda"],
            ["Regras de conteúdo", "ajuda"],
          ],
        },
      ].map((c) => ({
        t: c.t,
        items: c.items.map(([nn, p]) => ({ n: nn, go: go(p) })),
      })),
    };
  }

  render() {
    const {
      navC,
      alertTop,
      burger1,
      burger2,
      calcBlocked,
      calcBorder,
      calcCount,
      calcCountC,
      calcNet,
      calcTotal,
      canal,
      chat,
      ctaMark,
      ddItems,
      ddOff,
      ddOn,
      ddOpen,
      ddRot,
      extras,
      extrasInfo,
      faq,
      faqCats,
      flow,
      flowDot,
      footCols,
      goAjuda,
      goInicio,
      goMensagens,
      goSobre,
      goTaxas,
      hdrBg,
      hdrLine,
      hdrLogoOp,
      hdrLogoY,
      heroAlert,
      heroGo,
      heroToday,
      heroWave,
      how,
      imgH,
      imgML,
      integ,
      introMark,
      introOn,
      introY,
      isAjuda,
      isDesk,
      isInicio,
      isMensagens,
      isMob,
      isSobre,
      isSub,
      isTaxas,
      isWidgets,
      kinds,
      mobNav,
      monAlert,
      monScale,
      money,
      onParallax,
      onTxt,
      orbit,
      phoneOverlap,
      priceRows,
      rings,
      showMenu,
      sobreWave,
      stageH,
      stageRef,
      stats,
      stripeA,
      stripeB,
      sub,
      tDots,
      tNext,
      tPrev,
      tW,
      tX,
      testi,
      tiers,
      todayBottom,
      toggleMenu,
      txt,
      typeDemo,
      values,
      wCur,
      wDemo,
      wTabs,
    } = this.renderVals();
    return (
      <main className="brand-site">
        {introOn && (
          <>
            <div
              className="surface-5"
              style={{ transform: `translateY(${introY})` }}
            >
              {introMark}
              <span className="surface-3">
                <b className="surface-1">Fedha</b>
                <span className="surface-2">LIVE</span>
              </span>
              <span className="surface-4">DINHEIRO QUE SE OUVE</span>
            </div>
          </>
        )}

        <header
          className="surface-29"
          style={{
            background: `${hdrBg}`,
            borderBottom: `1px solid ${hdrLine}`,
          }}
        >
          <div className="surface-28">
            <button
              className="surface-8"
              style={{
                opacity: `${hdrLogoOp}`,
                transform: `translateY(${hdrLogoY})`,
              }}
              onClick={goInicio}
            >
              <div className="surface-6"></div>
              <span className="surface-7">
                <b className="surface-1">Fedha</b>
                <span className="surface-2">LIVE</span>
              </span>
            </button>
            {isDesk && (
              <>
                <nav className="surface-20">
                  <button
                    className="surface-9"
                    style={{ color: `${navC.inicio}` }}
                    onClick={goInicio}
                  >
                    INÍCIO
                  </button>
                  <div
                    className="surface-19"
                    onMouseEnter={ddOn}
                    onMouseLeave={ddOff}
                    onFocus={ddOn}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) ddOff();
                    }}
                    tabIndex={0}
                  >
                    <span
                      className="surface-11"
                      style={{ color: `${navC.canal}` }}
                    >
                      PARA O TEU CANAL{" "}
                      <span
                        className="surface-10"
                        style={{ transform: `rotate(${ddRot})` }}
                      >
                        ▾
                      </span>
                    </span>
                    {ddOpen && (
                      <>
                        <div className="surface-18">
                          <div className="surface-17">
                            {ddItems.map((d, index) => (
                              <React.Fragment key={index}>
                                <button className="surface-16" onClick={d.go}>
                                  <span className="surface-12">{d.k}</span>
                                  <div className="surface-15">
                                    <span className="surface-13">{d.t}</span>
                                    <span className="surface-14">{d.d}</span>
                                  </div>
                                </button>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    className="surface-9"
                    style={{ color: `${navC.taxas}` }}
                    onClick={goTaxas}
                  >
                    {this.props.presentationOnly ? "COMO FUNCIONA" : "TAXAS"}
                  </button>
                  <button
                    className="surface-9"
                    style={{ color: `${navC.sobre}` }}
                    onClick={goSobre}
                  >
                    {this.props.presentationOnly ? "INTEGRAÇÕES" : "QUEM SOMOS"}
                  </button>
                  <button
                    className="surface-9"
                    style={{ color: `${navC.ajuda}` }}
                    onClick={goAjuda}
                  >
                    {this.props.presentationOnly ? "LANÇAMENTO" : "AJUDA"}
                  </button>
                </nav>
                <div className="surface-24">
                  {this.props.presentationOnly ? <span className="surface-23 presentation-disabled" aria-disabled="true">Em breve<span className="surface-22">·</span></span> : <>
                    <a className="surface-21" href="/auth/entrar">Entrar</a>
                    <a className="surface-23" href="/auth/registo">Criar conta<span className="surface-22">↗</span></a>
                  </>}
                </div>
              </>
            )}
            {isMob && (
              <>
                <span className="surface-25"></span>
                <button
                  className="surface-27"
                  onClick={toggleMenu}
                  aria-label="Menu"
                >
                  <span
                    className="surface-26"
                    style={{ transform: `${burger1}` }}
                  ></span>
                  <span
                    className="surface-26"
                    style={{ transform: `${burger2}` }}
                  ></span>
                </button>
              </>
            )}
          </div>
        </header>
        {showMenu && (
          <>
            <div className="surface-36">
              {mobNav.map((item, index) => (
                <React.Fragment key={index}>
                  <button className="surface-31" onClick={item.go}>
                    {item.label}
                    <span className="surface-30">→</span>
                  </button>
                </React.Fragment>
              ))}
              <span className="surface-32"></span>
              <div className="surface-35">
                {this.props.presentationOnly ? <span className="surface-34 presentation-disabled" aria-disabled="true">Em breve</span> : <>
                  <a className="surface-33" href="/auth/entrar">Entrar</a>
                  <a className="surface-34" href="/auth/registo">Criar conta</a>
                </>}
              </div>
            </div>
          </>
        )}

        {isInicio && (
          <>
            <section className="surface-59" data-screen-label="Início · Hero">
              <div className="surface-37"></div>
              <div className="surface-58">
                <div className="surface-50">
                  {heroGo && (
                    <>
                      <h1 className="surface-44">
                        <span className="surface-39">
                          <span className="surface-38">Manda.</span>
                        </span>
                        <span className="surface-41">
                          <span className="surface-40">Toca.</span>
                          {heroWave}
                        </span>
                        <span className="surface-43">
                          <span className="surface-42">Ganha.</span>
                        </span>
                      </h1>
                      <p className="surface-45">
                        {this.props.presentationOnly ? "Em breve, a malta poderá pagar em Kwanza e a mensagem vai aparecer no ecrã da tua live, lida em voz alta. Sem app nova: funciona com o programa que já usas." : "A malta paga em Kwanza e a mensagem aparece no ecrã da tua live, lida em voz alta. Sem app nova: funciona com o programa que já usas."}
                      </p>
                      <div className="surface-49">
                        {this.props.presentationOnly ? <span className="surface-47 presentation-disabled" aria-disabled="true">Em breve<span className="surface-46">·</span></span> :
                          <a className="surface-47" href="/auth/registo">Criar a minha página<span className="surface-46">↗</span></a>}
                        <button className="surface-48" onClick={goMensagens}>
                          Saber mais
                        </button>
                      </div>
                      {this.props.presentationOnly && <p className="presentation-notice">Pré-lançamento · Demonstração da plataforma. Contas e pagamentos ainda não estão disponíveis.</p>}
                    </>
                  )}
                </div>
                <div
                  className="surface-57"
                  style={{ height: `${stageH}` }}
                  ref={stageRef}
                  onMouseMove={onParallax}
                >
                  <div className="surface-53">
                    <div className="surface-52" data-px="18">
                      <div className="surface-51"></div>
                    </div>
                  </div>
                  {rings}
                  <img
                    className="surface-54"
                    style={{ height: `${imgH}`, marginLeft: `${imgML}` }}
                    data-px="-8"
                    src="/brand/hero-streamer.png"
                    alt="Streamer a ouvir uma mensagem com auscultadores"
                  />
                  <div className="surface-55" style={{ top: `${alertTop}` }}>
                    {heroAlert}
                  </div>

                  <div
                    className="surface-56"
                    style={{ bottom: `${todayBottom}` }}
                  >
                    {heroToday}
                  </div>
                </div>
              </div>
            </section>

            <div className="surface-62">
              <div className="surface-60">{stripeA}</div>
              <div className="surface-61">{stripeB}</div>
            </div>

            <section
              className="surface-84"
              id="mensagens"
              data-screen-label="Início · Ao vivo"
            >
              <div className="surface-63"></div>
              <div className="surface-83">
                <div className="surface-70" data-rv="0">
                  <div className="surface-67">
                    <span className="surface-64">MENSAGENS AO VIVO</span>
                    <h2 className="surface-66">
                      O telemóvel dele.
                      <br />
                      <span className="surface-65">O ecrã da tua live.</span>
                    </h2>
                  </div>
                  <button className="surface-69" onClick={goMensagens}>
                    Saber mais<span className="surface-68">↗</span>
                  </button>
                </div>
                <div className="surface-82" data-rv="1">
                  <div className="surface-79">
                    <div className="surface-73">
                      <span className="surface-71"></span>
                      <span className="surface-71"></span>
                      <span className="surface-71"></span>
                      <span className="surface-72">
                        OBS Studio · Cena: Free Fire
                      </span>
                    </div>
                    <div className="surface-78">
                      <div className="surface-74"></div>
                      <img
                        className="surface-75"
                        src="/brand/hero-streamer.png"
                        alt=""
                      />

                      <div
                        className="surface-76"
                        style={{ transform: `scale(${monScale})` }}
                      >
                        {monAlert}
                      </div>
                      {isDesk && (
                        <>
                          <div className="surface-77">{chat}</div>
                        </>
                      )}
                    </div>
                  </div>
                  <div
                    className="surface-81"
                    style={{ marginLeft: `${phoneOverlap}px` }}
                  >
                    <div className="surface-80">{typeDemo}</div>
                  </div>
                </div>
              </div>
            </section>

            <section
              className="surface-101"
              id="como-funciona"
              data-screen-label="Início · Como funciona"
            >
              <div className="surface-100">
                <div className="surface-86" data-rv="0">
                  <span className="surface-64">COMO FUNCIONA</span>
                  <h2 className="surface-66">{this.props.presentationOnly ? "Do link ao ecrã da live." : "Do link ao levantamento."}</h2>
                  <p className="surface-85">
                    {this.props.presentationOnly ? "Vê como será a experiência de apoiar uma live. Todos os valores e estados apresentados são demonstrativos." : "Tudo o que precisas para receber, mostrar na live e levantar o teu dinheiro."}
                  </p>
                </div>
                <div className="surface-99">
                  <div className="surface-87"></div>
                  {how.map((c, index) => (
                    <React.Fragment key={index}>
                      <div className="surface-98" data-rv={c.d}>
                        <div className="surface-90">
                          <span className="surface-88">{c.n}</span>
                          <span className="surface-89">{c.k}</span>
                        </div>
                        <div className="surface-94">
                          {c.rows.map((r, index) => (
                            <React.Fragment key={index}>
                              <div className="surface-93">
                                <span className="surface-91">{r.a}</span>
                                <span
                                  className="surface-92"
                                  style={{ color: `${r.c}` }}
                                >
                                  {r.b}
                                </span>
                              </div>
                            </React.Fragment>
                          ))}
                        </div>
                        <div className="surface-97">
                          <span className="surface-95">{c.t}</span>
                          <span className="surface-96">{c.x}</span>
                        </div>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </section>

            <section
              className="surface-113"
              id="widgets"
              data-screen-label="Início · Para o teu canal"
            >
              <div className="surface-112">
                <div className="surface-105" data-rv="0">
                  <div className="surface-103">
                    <span className="surface-102">PARA O TEU CANAL</span>
                    <h2 className="surface-66">
                      Cada kwanza
                      <br />
                      vira espetáculo.
                    </h2>
                  </div>
                  <p className="surface-104">
                    Seis widgets que colas no OBS, no TikTok LIVE Studio ou no
                    CameraFi. Fundo transparente, letra grande.
                  </p>
                </div>
                {canal.map((c, index) => (
                  <React.Fragment key={index}>
                    <button
                      className="surface-111"
                      style={{ background: `${c.bg}`, color: `${c.fg}` }}
                      data-rv={c.d}
                      onClick={c.go}
                    >
                      <div className="surface-90">
                        <span className="surface-106">{c.k}</span>
                        <span
                          className="surface-107"
                          style={{ border: `1.5px solid ${c.fg}` }}
                        >
                          ↗
                        </span>
                      </div>
                      <div className="surface-108">{c.demo}</div>
                      <div className="surface-110">
                        <span className="surface-95">{c.t}</span>
                        <span className="surface-109">{c.x}</span>
                      </div>
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </section>

            <section
              className="surface-130"
              id="integracoes"
              data-screen-label="Início · Integrações"
            >
              <div className="surface-129">
                <div className="surface-120" data-rv="0">
                  <span className="surface-64">INTEGRAÇÕES</span>
                  <h2 className="surface-114">Funciona onde já fazes live.</h2>
                  <p className="surface-115">
                    Copias um link e colas no teu programa de transmissão. No
                    telemóvel, usa o CameraFi ou o PRISM. Se fazes live só pela
                    app, o Player toca o som numa coluna.
                  </p>
                  <div className="surface-119">
                    {integ.map((g, index) => (
                      <React.Fragment key={index}>
                        <div className="surface-118">
                          <span className="surface-116">{g.a}</span>
                          <span className="surface-117">{g.b}</span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                <div className="surface-128" data-rv="1">
                  <div className="surface-121"></div>
                  <div className="surface-122"></div>
                  <div className="surface-124">
                    <div className="surface-123"></div>
                  </div>
                  <div className="surface-127">
                    {orbit.map((o, index) => (
                      <React.Fragment key={index}>
                        <div
                          className="surface-126"
                          style={{ left: `${o.x}%`, top: `${o.y}%` }}
                        >
                          <div
                            className="surface-125"
                            style={{
                              background: `${o.bg}`,
                              color: `${o.fg}`,
                              padding: `${o.pd}`,
                              fontSize: `${o.fs}px`,
                            }}
                          >
                            {o.n}
                          </div>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section
              className="surface-148"
              data-screen-label="Início · Depoimentos"
            >
              <div className="surface-147">
                <div className="surface-134" data-rv="0">
                  <h2 className="surface-114">
                    Vozes de uma
                    <br />
                    live de exemplo.
                  </h2>
                  <div className="surface-133">
                    <button
                      className="surface-131"
                      onClick={tPrev}
                      aria-label="Mudar exemplo"
                    >
                      ←
                    </button>
                    <button
                      className="surface-132"
                      onClick={tNext}
                      aria-label="Mudar exemplo"
                    >
                      →
                    </button>
                  </div>
                </div>
                <div className="surface-144">
                  <div
                    className="surface-143"
                    style={{ transform: `translateX(${tX})` }}
                  >
                    {testi.map((q, index) => (
                      <React.Fragment key={index}>
                        <div
                          className="surface-142"
                          style={{
                            flex: `0 0 ${tW}`,
                            background: `${q.bg}`,
                            color: `${q.fg}`,
                            opacity: `${q.op}`,
                          }}
                        >
                          <span
                            className="surface-135"
                            style={{ color: `${q.star}` }}
                          >
                            ★★★★★
                          </span>
                          <span className="surface-136">"{q.q}"</span>
                          <div
                            className="surface-141"
                            style={{ borderTop: `1px solid ${q.line}` }}
                          >
                            <span className="surface-137">{q.i}</span>
                            <div className="surface-139">
                              <span className="surface-1">{q.n}</span>
                              <span className="surface-138">{q.p}</span>
                            </div>
                            <span className="surface-140">{this.props.presentationOnly ? "EXEMPLO" : "VERIFICADO"}</span>
                          </div>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                <div className="surface-146">
                  {tDots.map((d, index) => (
                    <React.Fragment key={index}>
                      <button
                        className="surface-145"
                        style={{ width: `${d.w}px`, background: `${d.c}` }}
                        onClick={d.go}
                        aria-label="Seleccionar exemplo"
                      ></button>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {isSub && (
          <>
            <section
              className="surface-57"
              style={{ background: `${sub.bg}` }}
              data-screen-label={sub.label}
            >
              <div
                className="surface-149"
                style={{ background: `${sub.mark}` }}
              ></div>
              <div className="surface-156">
                <div className="surface-151">
                  <button className="surface-150" onClick={goInicio}>
                    INÍCIO
                  </button>
                  <span>/</span>
                  <span className="surface-65">{sub.crumb}</span>
                </div>
                <h1 className="surface-154">
                  <span className="surface-39">
                    <span className="surface-152">{sub.h1}</span>
                  </span>
                  <span className="surface-43">
                    <span className="surface-153">{sub.h2}</span>
                  </span>
                </h1>
                <p className="surface-155">{sub.p}</p>
              </div>
            </section>
          </>
        )}

        {isMensagens && (
          <>
            <section className="surface-166">
              <div className="surface-165">
                <h2 className="surface-157" data-rv="0">
                  Três formas de falar na live.
                </h2>
                <div className="surface-164">
                  {kinds.map((k, index) => (
                    <React.Fragment key={index}>
                      <div
                        className="surface-163"
                        style={{ background: `${k.bg}`, color: `${k.fg}` }}
                        data-rv={k.d}
                      >
                        <div className="surface-159">
                          <span className="surface-106">{k.k}</span>
                          <span className="surface-158">{k.price}</span>
                        </div>
                        <div className="surface-160">{k.demo}</div>
                        <span className="surface-161">{k.t}</span>
                        <span className="surface-162">{k.x}</span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </section>
            <section className="surface-101">
              <div className="surface-176">
                <div className="surface-120" data-rv="0">
                  <span className="surface-64">EMISSÃO AUTOMÁTICA</span>
                  <h2 className="surface-167">Pagou, tocou.</h2>
                  <p className="surface-115">
                    Assim que o pagamento é confirmado, a mensagem entra na fila
                    e toca na live. Os filtros automáticos correm antes do
                    pagamento: o que é bloqueado nunca é cobrado.
                  </p>
                </div>
                <div className="surface-175" data-rv="1">
                  <div className="surface-168"></div>
                  <div
                    className="surface-169"
                    style={{ top: `${flowDot}%` }}
                  ></div>
                  {flow.map((f, index) => (
                    <React.Fragment key={index}>
                      <div
                        className="surface-174"
                        style={{ opacity: `${f.op}` }}
                      >
                        <div className="surface-172">
                          <span className="surface-170">{f.t}</span>
                          <span className="surface-171">{f.k}</span>
                        </div>
                        <span className="surface-173">{f.x}</span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </section>
            <section className="surface-183">
              <div className="surface-182">
                <h2 className="surface-167" data-rv="0">
                  Extras que <span className="surface-65">se fazem notar.</span>
                </h2>
                <div className="surface-181">
                  {extrasInfo.map((e, index) => (
                    <React.Fragment key={index}>
                      <div className="surface-180" data-rv={e.d}>
                        <span className="surface-177">{e.p}</span>
                        <span className="surface-178">{e.t}</span>
                        <span className="surface-179">{e.x}</span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {isWidgets && (
          <>
            <section className="surface-101">
              <div className="surface-196">
                <div className="surface-185">
                  {wTabs.map((w, index) => (
                    <React.Fragment key={index}>
                      <button
                        className="surface-184"
                        style={{
                          background: `${w.bg}`,
                          color: `${w.fg}`,
                          border: `1.5px solid ${w.line}`,
                        }}
                        onClick={w.go}
                      >
                        {w.n}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
                <div className="surface-195">
                  <div className="surface-187">
                    <span className="surface-186">
                      PRÉ-VISUALIZAÇÃO · FUNDO TRANSPARENTE
                    </span>
                    {wDemo}
                  </div>
                  <div className="surface-194">
                    <span className="surface-188">{wCur.k}</span>
                    <span className="surface-189">{wCur.t}</span>
                    <span className="surface-190">{wCur.x}</span>
                    <div className="surface-119">
                      {wCur.rows.map((r, index) => (
                        <React.Fragment key={index}>
                          <div className="surface-192">
                            <span className="surface-191">{r.a}</span>
                            <span className="surface-117">{r.b}</span>
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                    <span className="surface-25"></span>
                    <div className="surface-185">
                      {wCur.where.map((s, index) => (
                        <React.Fragment key={index}>
                          <span className="surface-193">{s}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {isTaxas && (
          <>
            <section className="surface-166">
              <div className="surface-220">
                <div className="surface-202" data-rv="0">
                  <h2 className="surface-167">Escreve e vê quanto custa.</h2>
                  <div className="surface-200">
                    {priceRows.map((r, index) => (
                      <React.Fragment key={index}>
                        <div
                          className="surface-199"
                          style={{ background: `${r.hl}` }}
                        >
                          <span
                            className="surface-197"
                            style={{ fontWeight: `${r.w}` }}
                          >
                            {r.a}
                          </span>
                          <span className="surface-198">{r.b}</span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                  <span className="surface-201">
                    Valores padrão. Cada streamer pode ajustar os seus.
                  </span>
                </div>
                <div className="surface-219" data-rv="1">
                  <div className="surface-90">
                    <span className="surface-188">CALCULADORA</span>
                    <span
                      className="surface-158"
                      style={{ color: `${calcCountC}` }}
                    >
                      <span className="message-character-count" key={calcCount}>{calcCount}</span>/200
                    </span>
                  </div>
                  <textarea
                    className="surface-203"
                    style={{ border: `2px solid ${calcBorder}` }}
                    value={txt}
                    onChange={onTxt}
                    maxLength="200"
                    aria-label="Mensagem para calcular o preço"
                  />
                  {calcBlocked && (
                    <>
                      <span className="surface-204">
                        Links, emails e números de telefone não são permitidos.
                      </span>
                    </>
                  )}
                  <div className="surface-207">
                    {tiers.map((tr, index) => (
                      <React.Fragment key={index}>
                        <div className="surface-110">
                          <div
                            className="surface-205"
                            style={{ background: `${tr.c}` }}
                          ></div>
                          <span
                            className="surface-206"
                            style={{ color: `${tr.tc}` }}
                          >
                            {tr.l}
                          </span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                  <div className="surface-213">
                    {extras.map((ex, index) => (
                      <React.Fragment key={index}>
                        <button className="surface-212" onClick={ex.toggle}>
                          <span
                            className="surface-209"
                            style={{ background: `${ex.track}` }}
                          >
                            <span
                              className="surface-208"
                              style={{
                                left: `${ex.knob}px`,
                                background: `${ex.kc}`,
                              }}
                            ></span>
                          </span>
                          <span className="surface-210">{ex.n}</span>
                          <span className="surface-211">{ex.p}</span>
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                  <div className="surface-218">
                    <div className="surface-110">
                      <span className="surface-214">O ESPECTADOR PAGA</span>
                      <span className="surface-215">{calcTotal} Kz</span>
                    </div>
                    <div className="surface-217">
                      <span className="surface-214">
                        TU RECEBES APÓS A COMISSÃO
                      </span>
                      <span className="surface-216">{calcNet} Kz</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <section className="surface-101">
              <div className="surface-224">
                <h2 className="surface-167" data-rv="0">
                  O caminho de <span className="surface-65">10.000 Kz.</span>
                </h2>
                <div className="surface-223">
                  {money.map((m, index) => (
                    <React.Fragment key={index}>
                      <div
                        className="surface-222"
                        style={{ background: `${m.bg}`, color: `${m.fg}` }}
                        data-rv={m.d}
                      >
                        <span className="surface-106">{m.k}</span>
                        <span className="surface-221">{m.v}</span>
                        <span className="surface-109">{m.x}</span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {isSobre && (
          <>
            <section className="surface-166">
              <div className="surface-231">
                <p className="surface-226" data-rv="0">
                  Em Angola, o apoio aos criadores ainda passa por
                  transferências, prints e números de telefone no chat. A Fedha
                  LIVE junta tudo num link:{" "}
                  <b className="surface-225">
                    a malta paga em Kwanza, a live ouve, o streamer recebe.
                  </b>
                </p>
                <div className="surface-230">
                  {values.map((v, index) => (
                    <React.Fragment key={index}>
                      <div
                        className="surface-229"
                        style={{ background: `${v.bg}`, color: `${v.fg}` }}
                        data-rv={v.d}
                      >
                        <span className="surface-227">{v.n}</span>
                        <span className="surface-25"></span>
                        <span className="surface-228">{v.t}</span>
                        <span className="surface-162">{v.x}</span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </section>
            <section
              className="surface-101"
              data-screen-label="Quem somos · O que fazemos"
            >
              <div className="surface-244">
                <h2 className="surface-66" data-rv="0">
                  O que a Fedha
                  <br />
                  <span className="surface-65">faz por ti.</span>
                </h2>
                <div className="surface-119">
                  <div className="surface-237" data-rv="1">
                    <div className="surface-234">
                      <span className="surface-232">01</span>
                      <span className="surface-233">
                        Alertas com voz na tua live
                      </span>
                    </div>
                    <span className="surface-190">
                      A mensagem aparece no ecrã e é lida em voz alta. Se for
                      áudio gravado, toca a voz de quem enviou.
                    </span>
                    <div className="surface-236">
                      {sobreWave}
                      <span className="surface-235">00:12</span>
                    </div>
                  </div>
                  <div className="surface-237" data-rv="2">
                    <div className="surface-234">
                      <span className="surface-232">02</span>
                      <span className="surface-233">Liga em minutos</span>
                    </div>
                    <span className="surface-190">
                      Um link para o OBS, o TikTok LIVE Studio, o CameraFi ou o
                      PRISM. Sem instalar nada.
                    </span>
                    <div className="surface-241">
                      <div className="surface-240">
                        <span className="surface-238">
                          fedha.live/w/kiami/alerta
                        </span>
                        <span className="surface-239">Copiar</span>
                      </div>
                    </div>
                  </div>
                  <div className="surface-237" data-rv="3">
                    <div className="surface-234">
                      <span className="surface-232">03</span>
                      <span className="surface-233">
                        Os teus dados ficam contigo
                      </span>
                    </div>
                    <span className="surface-190">
                      Ninguém vê o teu número nem o teu IBAN. A Fedha trata do
                      pagamento e do levantamento.
                    </span>
                    <div className="surface-243">
                      <span className="surface-242">+244 9•• ••• •••</span>
                      <span className="surface-242">AO06 •••• •••• ••••</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <section
              className="surface-113"
              data-screen-label="Quem somos · Números"
            >
              <div className="surface-248">
                {stats.map((s, index) => (
                  <React.Fragment key={index}>
                    <div className="surface-247" data-rv={s.d}>
                      <span className="surface-245">
                        <span data-count={s.v}>0</span>
                        {s.suf}
                      </span>
                      <span className="surface-246">{s.l}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </section>
          </>
        )}

        {isAjuda && (
          <>
            <section className="surface-166">
              <div className="surface-255">
                <div className="surface-185">
                  {faqCats.map((c, index) => (
                    <React.Fragment key={index}>
                      <button
                        className="surface-249"
                        style={{ background: `${c.bg}`, color: `${c.fg}` }}
                        onClick={c.go}
                      >
                        {c.n}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
                <div className="surface-200">
                  {faq.map((q, index) => (
                    <React.Fragment key={index}>
                      <div className="surface-254">
                        <button className="surface-252" onClick={q.toggle}>
                          <span className="surface-250">{q.q}</span>
                          <span
                            className="surface-251"
                            style={{
                              background: `${q.bg}`,
                              color: `${q.fg}`,
                              transform: `rotate(${q.rot})`,
                            }}
                          >
                            +
                          </span>
                        </button>
                        {q.open && (
                          <>
                            <p className="surface-253">{q.a}</p>
                          </>
                        )}
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        <section className="surface-262" id="lancamento" data-screen-label="CTA final">
          <div className="surface-261">
            <div className="surface-260" data-rv="0">
              {ctaMark}
              <h2 className="surface-256">
                A tua próxima live
                <br />
                vai soar diferente.
              </h2>
              {this.props.presentationOnly ? <>
                <span className="surface-258 presentation-disabled" aria-disabled="true">Em breve<span className="surface-257">·</span></span>
                <span className="surface-259 presentation-disclaimer">CONTAS E PAGAMENTOS INATIVOS · LANÇAMENTO EM PREPARAÇÃO</span>
              </> : <>
                <a className="surface-258" href="/auth/registo">Criar a minha página grátis<span className="surface-257">↗</span></a>
                <span className="surface-259">SEM MENSALIDADE · 10% POR MENSAGEM · LEVANTAMENTO EM KZ</span>
              </>}
            </div>
          </div>
        </section>

        <footer className="surface-275">
          <div className="surface-274">
            <div className="surface-268">
              <div className="surface-103">
                <div className="surface-263">
                  <div className="surface-6"></div>
                  <span className="surface-7">
                    <b className="surface-1">Fedha</b>
                    <span className="surface-2">LIVE</span>
                  </span>
                </div>
                <span className="surface-264">
                  {this.props.presentationOnly ? "Fedha Live · Projeto da CAVINOVA" : "Fedha Live, Lda."}
                  <br />
                  Talatona, Luanda, Angola
                </span>
              </div>
              {footCols.map((c, index) => (
                <React.Fragment key={index}>
                  <div className="surface-267">
                    <span className="surface-265">{c.t}</span>
                    {c.items.map((i, index) => (
                      <React.Fragment key={index}>
                        <button className="surface-266" onClick={i.go}>
                          {i.n}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                </React.Fragment>
              ))}
            </div>
            <div className="surface-271">
              {this.props.presentationOnly ? <span className="surface-269">PAGAMENTOS EM PREPARAÇÃO</span> : <>
                <span className="surface-269">MULTICAIXA EXPRESS</span>
                <span className="surface-269">REFERÊNCIA MULTICAIXA</span>
                <span className="surface-269">KWIK</span>
              </>}
              <span className="surface-25"></span>
              <span className="surface-270">
                Funciona no navegador. Não precisas de instalar nada.
              </span>
            </div>
            <div className="surface-272">Fedha LIVE</div>
            <div className="surface-273">
              <span>
                {this.props.presentationOnly ? "© 2026 CAVINOVA · Fedha Live. Todos os direitos reservados." : "© 2026 Fedha Live, Lda. Todos os direitos reservados."}
              </span>
              <span>Hora de Luanda · valores em Kwanza (Kz)</span>
            </div>
          </div>
        </footer>
      </main>
    );
  }
}
