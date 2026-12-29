/* Home importada fielmente de «Fedha Live UI Mockups - 10 · Home.html». Origem SHA256: 8fa839e391f25253f7e53e0a2a3347c4ebcb8f9c7742526fc32318ea1d48116f */
import React from "react";
export default class HomeClaude extends React.Component {
  state = {
    nome: 'Luana',
    msg: 'Boa noite mano, manda um salve pra malta de Viana!',
    tocar: false,
    wi: -1,
    ganho: 0,
    est: 0,
    prog: 0,
    al: 0,
    meta: 81600,
    n: 40,
    valor: 1000,
    cop: false
  };
  raiz = React.createRef();
  rota = React.createRef();
  sona = React.createRef();
  fim = React.createRef();
  atalho = React.createRef();
  arrasta = React.createRef();
  barra = React.createRef();
  PROGS = [{
    n: 'OBS e Streamlabs',
    c: 'largo',
    t: 'Cola o link como Browser Source. No YouTube, Twitch, Kick e Facebook podes mostrar também o QR da tua página.'
  }, {
    n: 'TikTok LIVE Studio',
    c: 'alto',
    t: 'Cola como Link Source. O TikTok não deixa mostrar QR, por isso o Fedha desliga-o por ti.'
  }, {
    n: 'PRISM e CameraFi',
    c: 'um',
    t: 'O telemóvel só aceita uma camada? O widget combinado junta alerta, meta e últimas mensagens no mesmo link.'
  }, {
    n: 'Só a app do telemóvel',
    c: 'som',
    t: 'Abre o Player noutro telemóvel ou numa coluna Bluetooth. A malta ouve cada mensagem na live, sem nada no ecrã.'
  }];
  ALERTAS = [{
    n: 'Edvaldo',
    kz: 2000,
    t: 'Esse clutch foi brabo demais, abraço do Cazenga!'
  }, {
    n: 'Luana',
    kz: 500,
    t: 'Kiami, manda salve pra malta do Lobito!'
  }, {
    n: 'DJ Nelo',
    kz: 10000,
    t: 'Esta é para o torneio de sábado. Bora ganhar!'
  }];
  kz = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' Kz';
  limpa = s => s.trim().replace(/\s+/g, ' ');
  conta = s => [...this.limpa(s)].length;
  preco = s => {
    const c = this.conta(s);
    return c <= 50 ? 500 : c <= 100 ? 1000 : 2000;
  };
  suja = s => /(https?:|www\.|\.(com|ao|net|live)\b|@|\b9\d{2}[ .-]?\d{3}[ .-]?\d{3}\b)/i.test(s);
  componentDidMount() {
    this.calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._s = () => {
      if (!this._r) this._r = requestAnimationFrame(() => {
        this._r = 0;
        this.desenha();
      });
    };
    window.addEventListener('scroll', this._s, {
      passive: true,
      capture: true
    });
    window.addEventListener('resize', this._s);
    this._c = () => this.toca();
    if (this.arrasta.current) this.arrasta.current.addEventListener('fl:confirmar', this._c);
    this._t = setInterval(() => {
      if (!this.calmo) this.setState(s => {
        const al = (s.al + 1) % 3;
        return {
          al,
          meta: s.meta >= 118000 ? 81600 : s.meta + this.ALERTAS[al].kz * .9
        };
      });
    }, 4200);
    this.desenha();
  }
  componentWillUnmount() {
    window.removeEventListener('scroll', this._s, {
      capture: true
    });
    window.removeEventListener('resize', this._s);
    clearInterval(this._t);
    clearInterval(this._k);
    clearTimeout(this._f);
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  desenha() {
    const H = window.innerHeight,
      lim = (x, a, b) => Math.max(a, Math.min(b, x));
    const r = this.rota.current;
    if (!r) return;
    const q = r.getBoundingClientRect(),
      t = lim(-q.top / Math.max(1, q.height - H), 0, 1);
    const tr = r.querySelector('[data-traco]'),
      pt = r.querySelector('[data-ponta]'),
      tu = r.querySelector('[data-tudo]'),
      an = r.querySelector('[data-anda]');
    let e = Math.min(4, Math.floor(t * 5));
    const f = this.calmo ? [.06, .3, .52, .74, 1][e] : .05 + .95 * lim(t / .93, 0, 1);
    const L = this._L || (this._L = tr.getTotalLength()),
      g = f * .985;
    tr.style.strokeDasharray = L * g + ' ' + L * 2;
    pt.style.strokeDashoffset = 1 - lim((f - .92) / .07, 0, 1);
    tu.style.opacity = lim((f - .985) / .015, 0, 1);
    const p = tr.getPointAtLength(L * f);
    an.style.left = (p.x + 14) / 210 * 100 + '%';
    an.style.top = (p.y + 14) / 207 * 100 + '%';
    if (e !== this.state.est) this.setState({
      est: e
    });
    r.querySelectorAll('[data-passo]').forEach((li, i) => {
      li.dataset.on = i === e ? 'sim' : i < e ? 'antes' : 'nao';
    });
    this.sona.current.querySelectorAll('svg').forEach(svg => {
      const b = svg.getBoundingClientRect();
      if (!b.height) return;
      const k = this.calmo ? 1 : lim((H * .86 - b.top) / (b.height * .62 + H * .3), 0, 1),
        l = svg.querySelector('[data-sona]');
      if (!l._l) {
        l._l = l.getTotalLength();
        l._p = [...svg.querySelectorAll('[data-ponto]')].map(g => {
          const c = g.querySelector('circle'),
            x = +c.getAttribute('cx'),
            y = +c.getAttribute('cy') + 10;
          let m = 1;
          for (let i = 0; i <= 420; i++) {
            const o = l.getPointAtLength(l._l * i / 420);
            if (Math.hypot(o.x - x, o.y - y) < 76) {
              m = i / 420;
              break;
            }
          }
          return [g, m];
        });
      }
      l.style.strokeDasharray = l._l;
      l.style.strokeDashoffset = l._l * (1 - k);
      l._p.forEach(([g, m]) => k >= m && k > 0 ? g.setAttribute('data-on', '') : g.removeAttribute('data-on'));
    });
    const a = this.atalho.current;
    const y = window.scrollY || -this.raiz.current.getBoundingClientRect().top,
      sobe = y < (this._y ?? y) - 2;
    if (Math.abs(y - (this._y ?? y)) > 2) this._sobe = sobe;
    this._y = y;
    if (a) a.toggleAttribute('data-on', q.top < H * .1 && (q.bottom > H * .9 || !!this._sobe) && this.fim.current.getBoundingClientRect().top > H * .8);
  }
  sino() {
    try {
      const A = window.AudioContext || window.webkitAudioContext,
        c = this._a || (this._a = new A()),
        t = c.currentTime;
      c.resume && c.resume();
      [[587, 0], [880, .11], [1174, .22]].forEach(([f, d]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, t + d);
        g.gain.linearRampToValueAtTime(.16, t + d + .015);
        g.gain.exponentialRampToValueAtTime(.0001, t + d + .5);
        o.connect(g).connect(c.destination);
        o.start(t + d);
        o.stop(t + d + .55);
      });
    } catch (e) {}
  }
  toca() {
    if (this.state.tocar || this.suja(this.state.msg)) return;
    const txt = this.limpa(this.state.msg) || 'Boa noite, malta!',
      w = txt.split(' '),
      dur = Math.max(1800, w.length * 340),
      comSom = this.props.som ?? true;
    this.setState({
      tocar: true,
      wi: -1,
      ganho: 0,
      msg: txt
    });
    if (comSom) this.sino();
    const poe = v => {
      const b = this.barra.current;
      if (b) b.style.setProperty('--lido', v + '%');
    };
    poe(0);
    const acaba = () => {
      if (this._fechou) return;
      this._fechou = true;
      clearInterval(this._k);
      clearTimeout(this._f);
      poe(100);
      this.setState({
        wi: -1
      });
      setTimeout(() => {
        this.setState({
          tocar: false,
          ganho: this.preco(txt) * .9
        });
        poe(0);
      }, 700);
    };
    this._fechou = false;
    setTimeout(() => {
      const t0 = performance.now();
      let fala = false;
      this._k = setInterval(() => {
        const p = Math.min(1, (performance.now() - t0) / dur);
        this.setState({
          wi: Math.min(w.length - 1, Math.floor(p * w.length))
        });
        poe(p * 100);
        if (p >= 1 && !fala) acaba();
      }, 60);
      if (comSom && window.speechSynthesis) {
        try {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance((this.limpa(this.state.nome) || 'Anónimo') + ' diz: ' + txt),
            vs = speechSynthesis.getVoices();
          u.lang = 'pt-PT';
          const v = vs.find(x => x.localService && /pt[-_](AO|PT)/i.test(x.lang)) || vs.find(x => x.localService && /^pt/i.test(x.lang));
          if (!v || !v.localService) throw new Error('Voz local indisponível');
          u.voice = v;
          u.onstart = () => {
            fala = true;
          };
          u.onend = acaba;
          u.onerror = () => {
            fala = false;
          };
          speechSynthesis.speak(u);
        } catch (e) {}
      }
      this._f = setTimeout(acaba, dur + 6000);
    }, comSom ? 520 : 120);
  }
  renderVals() {
    const s = this.state,
      h = React.createElement,
      suja = this.suja(s.msg),
      c = this.conta(s.msg),
      pr = this.preco(s.msg),
      g = this.PROGS[s.prog],
      al = this.ALERTAS[s.al],
      bruto = s.n * s.valor,
      pc = (s.n - 1) / 99;
    const v = {
      raiz: this.raiz,
      rota: this.rota,
      sona: this.sona,
      fim: this.fim,
      atalho: this.atalho,
      arrasta: this.arrasta,
      barra: this.barra,
      aTocar: s.tocar ? 'sim' : 'nao',
      nome: s.nome,
      msg: s.msg,
      parado: !s.tocar,
      tocando: s.tocar,
      bloqueada: suja || s.tocar,
      mudaNome: e => this.setState({
        nome: e.target.value,
        ganho: 0
      }),
      mudaMsg: e => this.setState({
        msg: e.target.value,
        ganho: 0
      }),
      preco: this.kz(pr),
      palavras: this.limpa(s.msg).split(' ').map((w, i) => h(React.Fragment, {
        key: i
      }, i === s.wi ? h('mark', null, w) : w, ' ')),
      avisoTipo: suja ? 'erro' : s.ganho ? 'ganho' : 'normal',
      aviso: suja ? 'Links e contactos não passam. Nada é cobrado.' : s.tocar ? 'A demonstração está a tocar.' : s.ganho ? 'Exemplo: ' + this.kz(s.ganho) + ' para o criador.' : c > 50 ? c + ' caracteres, ' + this.kz(pr) + '. O texto define o preço.' : 'Demonstração local. São ' + c + ' caracteres.',
      est: String(s.est),
      copia: () => {},
      copiado: 'Exemplo',
      progs: this.PROGS.map((p, i) => ({
        n: p.n,
        on: i === s.prog ? 'true' : 'false',
        vai: () => this.setState({
          prog: i
        })
      })),
      cena: g.c,
      nota: g.t,
      al: {
        n: al.n,
        t: al.t,
        v: this.kz(al.kz)
      },
      nivel: 'fl-nivel' + (al.kz >= 5000 ? ' fl-nivel--super' : al.kz >= 1000 ? ' fl-nivel--destaque' : ''),
      topo: g.c === 'um' ? [{
        n: 'Edvaldo',
        v: '2.000'
      }, {
        n: 'Luana',
        v: '500'
      }, {
        n: 'Joana M.',
        v: '1.000'
      }] : [{
        n: 'DJ Nelo',
        v: '20.000'
      }, {
        n: 'Edvaldo',
        v: '19.000'
      }, {
        n: 'Luana',
        v: '9.000'
      }],
      metaV: Math.round(s.meta / 1200) + '%',
      metaW: s.meta / 1200 + '%',
      n: s.n,
      mudaN: e => this.setState({
        n: +e.target.value
      }),
      nMsgs: s.n + (s.n === 1 ? ' mensagem' : ' mensagens'),
      cada: this.kz(s.valor),
      bruto: this.kz(bruto),
      teu: this.kz(bruto * .9),
      nosso: this.kz(bruto * .1),
      corrida: `calc(6px + (100% - 58px) * ${pc})`,
      corridaCheia: `calc(58px + (100% - 58px) * ${pc})`,
      rasgo: {
        '--rx': 6 + pc * 14 + 'px',
        '--rr': 1.5 + pc * 5 + 'deg'
      },
      valores: [500, 1000, 2000, 5000].map(x => ({
        t: this.kz(x).replace(' Kz', ''),
        on: x === s.valor,
        vai: () => this.setState({
          valor: x
        })
      })),
      visita: e => e.preventDefault()
    };
    for (let i = 0; i < 5; i++) v['e' + i] = s.est === i;
    return v;
  }
  render() {
    const v = this.renderVals(),
      h = React.createElement;
    return h("div", {
      "className": "fl h",
      "ref": v.raiz,
      "data-a-tocar": v.aTocar
    }, h("header", {
      "className": "h-topo"
    }, h("div", {
      "className": "h-dentro"
    }, h("a", {
      "className": "fl-logo",
      "href": "#inicio",
      "aria-label": "Fedha Live, início"
    }, h("span", {
      "className": "fl-simbolo"
    }), h("b", {}, "Fedha"), h("span", {}, "LIVE")), h("nav", {
      "aria-label": "Principal"
    }, h("a", {
      "href": "#percurso"
    }, "Como funciona"), h("a", {
      "href": "#live"
    }, "Na tua live"), h("a", {
      "href": "#contas"
    }, "Contas"), h("a", {
      "href": "#perguntas"
    }, "Perguntas")), h("span", {
      "className": "h-entrar preview-disabled",
      "aria-disabled": "true"
    }, "Em breve"))), h("main", {}, h("section", {
      "className": "h-abre",
      "id": "inicio",
      "data-screen-label": "Home · Abertura"
    }, h("div", {
      "className": "h-dentro"
    }, h("h1", {
      "className": "h-h1",
      "aria-label": "Dinheiro que se ouve."
    }, h("span", {
      "aria-hidden": "true"
    }, "Dinheiro"), h("span", {
      "aria-hidden": "true"
    }, "que se ", h("span", {
      "className": "h-ouve"
    }, h("i", {
      "style": {
        "--i": "0"
      }
    }, "o"), h("i", {
      "style": {
        "--i": "1"
      }
    }, "u"), h("i", {
      "style": {
        "--i": "2"
      }
    }, "v"), h("i", {
      "style": {
        "--i": "3"
      }
    }, "e"), h("i", {
      "style": {
        "--i": "4"
      }
    }, ".")))), h("div", {
      "className": "h-abre__baixo"
    }, h("div", {
      "className": "h-abre__fala"
    }, h("p", {
      "className": "h-p"
    }, "Em breve, a malta poderá pagar em Kwanza para te mandar uma mensagem. A tua live mostra-a e lê-a em voz alta."), h("span", {
      "className": "h-cta preview-disabled",
      "aria-disabled": "true"
    }, "Em breve", h("span", {
      "className": "h-cta__bola"
    }, h("span", {
      "className": "fl-simbolo"
    }), h("span", {
      "className": "fl-simbolo"
    }))), h("p", {
      "className": "preview-note"
    }, "Pré-lançamento · Demonstração da experiência.")), h("div", {
      "className": "fl-talao fl-talao--sinal h-talao",
      "aria-label": "Demonstração local de mensagem, sem pagamento"
    }, h("div", {
      "className": "fl-talao__cabeca"
    }, h("span", {
      "className": "fl-logo"
    }, h("span", {
      "className": "fl-simbolo"
    }), h("b", {}, "Fedha"), h("span", {}, "LIVE")), h("span", {
      "className": "fl-talao__valor",
      "aria-live": "polite"
    }, v.preco)), h("div", {
      "className": "fl-talao__corpo"
    }, h("label", {}, h("span", {
      "className": "h-so-leitor"
    }, "O teu nome"), h("input", {
      "type": "text",
      "maxLength": "24",
      "value": v.nome,
      "onChange": v.mudaNome,
      "autoComplete": "off",
      "spellCheck": false,
      "data-local-demo": "true"
    })), v.parado ? h(React.Fragment, null, h("label", {}, h("span", {
      "className": "h-so-leitor"
    }, "A tua mensagem, até 200 caracteres"), h("textarea", {
      "className": "h-msg",
      "maxLength": "200",
      "value": v.msg,
      "onChange": v.mudaMsg,
      "spellCheck": false,
      "data-local-demo": "true"
    }))) : null, v.tocando ? h(React.Fragment, null, h("p", {
      "className": "h-msg"
    }, v.palavras)) : null, h("div", {
      "className": "fl-talao__barra",
      "aria-hidden": "true",
      "ref": v.barra
    }, h("i", {})), h("div", {
      "className": "h-talao__pe"
    }, h("p", {
      "data-tipo": v.avisoTipo,
      "role": "status"
    }, v.aviso), h("button", {
      "className": "fl-arrastar fl-arrastar--escuro",
      "type": "button",
      "data-fl-arrastar": "",
      "data-um-toque": "",
      "data-feito": "A tocar",
      "ref": v.arrasta,
      "disabled": v.bloqueada
    }, h("span", {
      "className": "fl-arrastar__cheio"
    }), h("span", {
      "className": "fl-arrastar__puxador"
    }, h("span", {
      "className": "fl-simbolo"
    })), h("span", {
      "className": "fl-arrastar__texto"
    }, "Arrasta e ouve"), h("span", {
      "className": "fl-arrastar__seta"
    })))))))), h("section", {
      "className": "h-rota",
      "id": "percurso",
      "data-screen-label": "Home · Percurso",
      "ref": v.rota
    }, h("div", {
      "className": "h-rota__palco"
    }, h("div", {
      "className": "h-dentro"
    }, h("div", {
      "className": "h-rota__desenho",
      "aria-hidden": "true"
    }, h("svg", {
      "viewBox": "-14 -14 210 207"
    }, h("defs", {}, h("mask", {
      "id": "h-m",
      "maskUnits": "userSpaceOnUse",
      "x": "-20",
      "y": "-20",
      "width": "224",
      "height": "220"
    }, h("path", {
      "data-ponta": "",
      "d": "M141 2C122 28 104 42 74 52M145 4C146 36 154 60 172 82",
      "pathLength": "1",
      "fill": "none",
      "stroke": "#fff",
      "strokeWidth": "30",
      "strokeDasharray": "1 2",
      "strokeDashoffset": "1"
    }), h("rect", {
      "data-tudo": "",
      "x": "-20",
      "y": "-20",
      "width": "224",
      "height": "220",
      "fill": "#fff",
      "opacity": "0"
    }))), h("path", {
      "fill": "var(--verde-2)",
      "fillRule": "evenodd",
      "d": "M140.6 0C123.1 23.4 100 33.7 73.3 39.6L84.6 61.4C102.7 53.1 119 37.7 129.7 20.6L108.8 85.2C94.9 73.8 78.5 67.4 61 67.4C30.2 67.4 0 92 0 124.5C0 159.1 26.1 178.8 56 178.8C85.3 178.8 106.3 157.1 116.6 122.6C120.2 132.1 121.2 143.4 130.5 143.4C136.6 143.4 139.1 140.4 139.1 134C139.1 124.4 129.6 109.8 124.2 101.6L145.4 27C145.8 47.2 149.2 67.1 159.8 85.4L181.6 74C163.1 53.7 148.8 30.6 148.6 2.4L140.6 0ZM102.9 105C90 90.6 76 86.2 60 86.2C38.6 86.2 18.4 102.7 18.4 125C18.4 147.2 34.3 160.4 55 160.4C83.6 160.4 94.8 134.5 102.9 105Z"
    }), h("path", {
      "data-traco": "",
      "d": "M129.5 134C127 124 121 111 113 101C100 85 80 76.8 61 76.8C32 76.8 9.2 96 9.2 124.5C9.2 153 30 169.6 55.5 169.6C84 169.6 100 146 109.5 114L143 8",
      "fill": "none",
      "stroke": "var(--sinal)",
      "strokeWidth": "18.4",
      "strokeLinecap": "round"
    }), h("path", {
      "fill": "var(--sinal)",
      "fillRule": "evenodd",
      "mask": "url(#h-m)",
      "d": "M140.6 0C123.1 23.4 100 33.7 73.3 39.6L84.6 61.4C102.7 53.1 119 37.7 129.7 20.6L108.8 85.2C94.9 73.8 78.5 67.4 61 67.4C30.2 67.4 0 92 0 124.5C0 159.1 26.1 178.8 56 178.8C85.3 178.8 106.3 157.1 116.6 122.6C120.2 132.1 121.2 143.4 130.5 143.4C136.6 143.4 139.1 140.4 139.1 134C139.1 124.4 129.6 109.8 124.2 101.6L145.4 27C145.8 47.2 149.2 67.1 159.8 85.4L181.6 74C163.1 53.7 148.8 30.6 148.6 2.4L140.6 0ZM102.9 105C90 90.6 76 86.2 60 86.2C38.6 86.2 18.4 102.7 18.4 125C18.4 147.2 34.3 160.4 55 160.4C83.6 160.4 94.8 134.5 102.9 105Z"
    })), h("div", {
      "className": "h-anda",
      "data-anda": ""
    }, h("div", {
      "data-e": v.est
    }, v.e0 ? h(React.Fragment, null, h("b", {}, "Luana"), h("span", {}, "Kiami, manda salve pra malta do Lobito!")) : null, v.e1 ? h(React.Fragment, null, h("b", {}, "Pode passar"), h("small", {}, "sem links, sem insultos")) : null, v.e2 ? h(React.Fragment, null, h("small", {}, "Multicaixa Express"), h("span", {
      "className": "h-kz"
    }, "500 Kz")) : null, v.e3 ? h(React.Fragment, null, h("div", {
      "className": "fl-som",
      "data-tocar": ""
    }, h("i", {
      "style": {
        "--i": "0",
        "--h": "40%"
      }
    }), h("i", {
      "style": {
        "--i": "1",
        "--h": "80%"
      }
    }), h("i", {
      "style": {
        "--i": "2",
        "--h": "55%"
      }
    }), h("i", {
      "style": {
        "--i": "3",
        "--h": "100%"
      }
    }), h("i", {
      "style": {
        "--i": "4",
        "--h": "70%"
      }
    }), h("i", {
      "style": {
        "--i": "5",
        "--h": "90%"
      }
    }), h("i", {
      "style": {
        "--i": "6",
        "--h": "45%"
      }
    }), h("i", {
      "style": {
        "--i": "7",
        "--h": "75%"
      }
    }), h("i", {
      "style": {
        "--i": "8",
        "--h": "100%"
      }
    }), h("i", {
      "style": {
        "--i": "9",
        "--h": "60%"
      }
    }), h("i", {
      "style": {
        "--i": "10",
        "--h": "85%"
      }
    }), h("i", {
      "style": {
        "--i": "11",
        "--h": "50%"
      }
    }), h("i", {
      "style": {
        "--i": "12",
        "--h": "70%"
      }
    }), h("i", {
      "style": {
        "--i": "13",
        "--h": "35%"
      }
    }))) : null, v.e4 ? h(React.Fragment, null, h("small", {}, "fica contigo"), h("span", {
      "className": "h-kz"
    }, "450 Kz")) : null))), h("ol", {}, h("li", {
      "data-passo": "0",
      "data-on": "sim"
    }, h("h2", {
      "className": "h-t2"
    }, "Escreve."), h("p", {
      "className": "h-p"
    }, "No lançamento, a Luana poderá abrir a página do criador no telemóvel. Sem instalar uma nova app.")), h("li", {
      "data-passo": "1"
    }, h("h2", {
      "className": "h-t2"
    }, "Filtra."), h("p", {
      "className": "h-p"
    }, "A mensagem passa por filtros antes de haver qualquer pagamento.")), h("li", {
      "data-passo": "2"
    }, h("h2", {
      "className": "h-t2"
    }, "Paga."), h("p", {
      "className": "h-p"
    }, "Pagamento em Kwanza: métodos, preços e condições em preparação. Esta é uma demonstração.")), h("li", {
      "data-passo": "3"
    }, h("h2", {
      "className": "h-t2"
    }, "Fala."), h("p", {
      "className": "h-p"
    }, "O talão entra na live e a voz lê até ao fim. Tu continuas a jogar, a cantar, a vender.")), h("li", {
      "data-passo": "4"
    }, h("h2", {
      "className": "h-t2"
    }, "Fica."), h("p", {
      "className": "h-p"
    }, "O criador acompanha os seus recebimentos. A liquidação será feita pelo parceiro de pagamentos a confirmar.")))))), h("section", {
      "className": "h-live",
      "id": "live",
      "data-screen-label": "Home · Na tua live"
    }, h("div", {
      "className": "h-dentro"
    }, h("div", {
      "className": "h-live__cima"
    }, h("h2", {
      "className": "h-t2"
    }, "Cola um link.", h("br", {}), "A live acorda."), h("div", {
      "className": "h-live__link"
    }, h("span", {}, "fedha.live/o/demonstracao…"), h("button", {
      "type": "button",
      "disabled": true
    }, "Exemplo"))), h("div", {
      "className": "h-progs",
      "role": "group",
      "aria-label": "Onde fazes live"
    }, v.progs.map((p, index) => h(React.Fragment, {
      key: index
    }, h("button", {
      "type": "button",
      "aria-pressed": p.on,
      "onClick": p.vai
    }, p.n)))), h("div", {
      "className": "h-ecra"
    }, h("div", {
      "className": "h-ecra__q",
      "data-cena": v.cena
    }, h("span", {
      "className": "h-ecra__tu",
      "aria-hidden": "true"
    }, "Tu"), h("div", {
      "className": "h-w h-w1"
    }, h("div", {
      "className": v.nivel
    }, h("div", {
      "className": "fl-talao"
    }, h("div", {
      "className": "fl-talao__cabeca"
    }, h("span", {
      "className": "fl-logo"
    }, h("span", {
      "className": "fl-simbolo"
    }), h("b", {}, "Fedha"), h("span", {}, "LIVE")), h("span", {
      "className": "fl-talao__valor"
    }, v.al.v)), h("div", {
      "className": "fl-talao__corpo"
    }, h("span", {
      "className": "fl-talao__nome"
    }, v.al.n), h("span", {
      "className": "fl-talao__texto"
    }, v.al.t))))), h("div", {
      "className": "h-w h-w3"
    }, v.topo.map((r, index) => h(React.Fragment, {
      key: index
    }, h("div", {}, h("b", {}, r.n), h("em", {}, r.v))))), h("div", {
      "className": "h-w h-w2"
    }, h("div", {}, "Cadeira gamer nova", h("span", {}, v.metaV)), h("i", {}, h("b", {
      "style": {
        "width": v.metaW
      }
    }))), h("div", {
      "className": "h-w h-w5"
    }, h("svg", {
      "viewBox": "0 0 25 25",
      "role": "img",
      "aria-label": "QR ilustrativo, não disponível no pré-lançamento",
      "shapeRendering": "crispEdges"
    }, h("path", {
      "fill": "var(--tinta)",
      "d": "M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM16 0h1v1h-1zM18 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM21 0h1v1h-1zM22 0h1v1h-1zM23 0h1v1h-1zM24 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM14 1h1v1h-1zM15 1h1v1h-1zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM11 2h1v1h-1zM14 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM10 3h1v1h-1zM13 3h1v1h-1zM15 3h1v1h-1zM16 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM21 3h1v1h-1zM22 3h1v1h-1zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM13 4h1v1h-1zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM21 4h1v1h-1zM22 4h1v1h-1zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM12 5h1v1h-1zM13 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM16 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM20 6h1v1h-1zM21 6h1v1h-1zM22 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM8 7h1v1h-1zM14 7h1v1h-1zM15 7h1v1h-1zM0 8h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM9 8h1v1h-1zM10 8h1v1h-1zM11 8h1v1h-1zM12 8h1v1h-1zM13 8h1v1h-1zM14 8h1v1h-1zM18 8h1v1h-1zM19 8h1v1h-1zM20 8h1v1h-1zM21 8h1v1h-1zM22 8h1v1h-1zM1 9h1v1h-1zM2 9h1v1h-1zM4 9h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM16 9h1v1h-1zM19 9h1v1h-1zM23 9h1v1h-1zM0 10h1v1h-1zM1 10h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM10 10h1v1h-1zM11 10h1v1h-1zM12 10h1v1h-1zM13 10h1v1h-1zM15 10h1v1h-1zM17 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM21 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM2 11h1v1h-1zM5 11h1v1h-1zM8 11h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM14 11h1v1h-1zM15 11h1v1h-1zM16 11h1v1h-1zM17 11h1v1h-1zM18 11h1v1h-1zM19 11h1v1h-1zM24 11h1v1h-1zM0 12h1v1h-1zM3 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM13 12h1v1h-1zM14 12h1v1h-1zM17 12h1v1h-1zM18 12h1v1h-1zM20 12h1v1h-1zM22 12h1v1h-1zM23 12h1v1h-1zM24 12h1v1h-1zM0 13h1v1h-1zM1 13h1v1h-1zM2 13h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM8 13h1v1h-1zM9 13h1v1h-1zM12 13h1v1h-1zM13 13h1v1h-1zM16 13h1v1h-1zM19 13h1v1h-1zM21 13h1v1h-1zM23 13h1v1h-1zM0 14h1v1h-1zM2 14h1v1h-1zM3 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM15 14h1v1h-1zM17 14h1v1h-1zM18 14h1v1h-1zM19 14h1v1h-1zM20 14h1v1h-1zM21 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM0 15h1v1h-1zM3 15h1v1h-1zM4 15h1v1h-1zM5 15h1v1h-1zM7 15h1v1h-1zM8 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM14 15h1v1h-1zM16 15h1v1h-1zM18 15h1v1h-1zM19 15h1v1h-1zM20 15h1v1h-1zM24 15h1v1h-1zM0 16h1v1h-1zM2 16h1v1h-1zM3 16h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM9 16h1v1h-1zM12 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM22 16h1v1h-1zM8 17h1v1h-1zM10 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM21 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM11 18h1v1h-1zM12 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM24 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM8 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM21 19h1v1h-1zM24 19h1v1h-1zM0 20h1v1h-1zM2 20h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM12 20h1v1h-1zM13 20h1v1h-1zM14 20h1v1h-1zM15 20h1v1h-1zM16 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM22 20h1v1h-1zM0 21h1v1h-1zM2 21h1v1h-1zM3 21h1v1h-1zM4 21h1v1h-1zM6 21h1v1h-1zM8 21h1v1h-1zM12 21h1v1h-1zM13 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM0 22h1v1h-1zM2 22h1v1h-1zM3 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM8 22h1v1h-1zM10 22h1v1h-1zM14 22h1v1h-1zM15 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM12 23h1v1h-1zM14 23h1v1h-1zM15 23h1v1h-1zM16 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM24 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM3 24h1v1h-1zM4 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM9 24h1v1h-1zM10 24h1v1h-1zM11 24h1v1h-1zM12 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM18 24h1v1h-1zM19 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM22 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1z"
    })), h("span", {}, "EXEMPLO")), h("div", {
      "className": "h-coluna"
    }, h("div", {
      "className": "fl-som",
      "data-tocar": ""
    }, h("i", {
      "style": {
        "--i": "0",
        "--h": "30%"
      }
    }), h("i", {
      "style": {
        "--i": "1",
        "--h": "62%"
      }
    }), h("i", {
      "style": {
        "--i": "2",
        "--h": "44%"
      }
    }), h("i", {
      "style": {
        "--i": "3",
        "--h": "88%"
      }
    }), h("i", {
      "style": {
        "--i": "4",
        "--h": "100%"
      }
    }), h("i", {
      "style": {
        "--i": "5",
        "--h": "58%"
      }
    }), h("i", {
      "style": {
        "--i": "6",
        "--h": "80%"
      }
    }), h("i", {
      "style": {
        "--i": "7",
        "--h": "40%"
      }
    }), h("i", {
      "style": {
        "--i": "8",
        "--h": "66%"
      }
    }), h("i", {
      "style": {
        "--i": "9",
        "--h": "28%"
      }
    })), h("p", {}, "Só som, na tua coluna.")))), h("p", {
      "className": "h-p h-live__nota",
      "aria-live": "polite"
    }, v.nota))), h("section", {
      "className": "h-sona",
      "id": "sona",
      "data-screen-label": "Home · Sona",
      "ref": v.sona
    }, h("div", {
      "className": "h-dentro"
    }, h("div", {
      "className": "h-sona__txt"
    }, h("h2", {
      "className": "h-t2"
    }, "Uma linha só, da malta até ti."), h("p", {
      "className": "h-p"
    }, "No leste de Angola, os sona contam histórias na areia: marcam-se pontos e uma linha passa à volta de todos sem levantar o dedo. O símbolo do Fedha também é um traço só. Aqui, cada ponto é alguém que te manda uma mensagem.")), h("svg", {
      "className": "h-larga",
      "viewBox": "-40 -40 1424 656",
      "role": "img",
      "aria-label": "Desenho inspirado nos sona: uma linha contínua à volta de 21 pontos com nomes de lugares de Angola"
    }, h("path", {
      "className": "h-linha",
      "data-sona": "",
      "d": "M48 48A67.9 67.9 0 0 1 144 48L624 528A67.9 67.9 0 0 0 720 528L1200 48A67.9 67.9 0 0 1 1296 48L1296 48A67.9 67.9 0 0 1 1296 144L912 528A67.9 67.9 0 0 1 816 528L336 48A67.9 67.9 0 0 0 240 48L48 240A67.9 67.9 0 0 0 48 336L240 528A67.9 67.9 0 0 0 336 528L816 48A67.9 67.9 0 0 1 912 48L1296 432A67.9 67.9 0 0 1 1296 528L1296 528A67.9 67.9 0 0 1 1200 528L720 48A67.9 67.9 0 0 0 624 48L144 528A67.9 67.9 0 0 1 48 528L48 528A67.9 67.9 0 0 1 48 432L432 48A67.9 67.9 0 0 1 528 48L1008 528A67.9 67.9 0 0 0 1104 528L1296 336A67.9 67.9 0 0 0 1296 240L1104 48A67.9 67.9 0 0 0 1008 48L528 528A67.9 67.9 0 0 1 432 528L48 144A67.9 67.9 0 0 1 48 48Z"
    }), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "118",
      "textAnchor": "middle"
    }, "Cazenga")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "118",
      "textAnchor": "middle"
    }, "Lobito")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "118",
      "textAnchor": "middle"
    }, "Cabinda")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "672",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "672",
      "y": "118",
      "textAnchor": "middle"
    }, "Huambo")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "864",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "864",
      "y": "118",
      "textAnchor": "middle"
    }, "Viana")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "1056",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "1056",
      "y": "118",
      "textAnchor": "middle"
    }, "Dundo")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "1248",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "1248",
      "y": "118",
      "textAnchor": "middle"
    }, "Benguela")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "310",
      "textAnchor": "middle"
    }, "Lubango")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "310",
      "textAnchor": "middle"
    }, "Sumbe")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "310",
      "textAnchor": "middle"
    }, "Malanje")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "672",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "672",
      "y": "310",
      "textAnchor": "middle"
    }, "Luena")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "864",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "864",
      "y": "310",
      "textAnchor": "middle"
    }, "Kilamba")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "1056",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "1056",
      "y": "310",
      "textAnchor": "middle"
    }, "Uíge")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "1248",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "1248",
      "y": "310",
      "textAnchor": "middle"
    }, "Ondjiva")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "502",
      "textAnchor": "middle"
    }, "Saurimo")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "502",
      "textAnchor": "middle"
    }, "Catumbela")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "502",
      "textAnchor": "middle"
    }, "Cuito")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "672",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "672",
      "y": "502",
      "textAnchor": "middle"
    }, "Soyo")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "864",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "864",
      "y": "502",
      "textAnchor": "middle"
    }, "Moçâmedes")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "1056",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "1056",
      "y": "502",
      "textAnchor": "middle"
    }, "Menongue")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "1248",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "1248",
      "y": "502",
      "textAnchor": "middle"
    }, "Ndalatando"))), h("svg", {
      "className": "h-alta",
      "viewBox": "-40 -40 656 1424",
      "role": "img",
      "aria-label": "Desenho inspirado nos sona: uma linha contínua à volta de 21 pontos com nomes de lugares de Angola"
    }, h("path", {
      "className": "h-linha",
      "data-sona": "",
      "d": "M48 48A67.9 67.9 0 0 1 144 48L528 432A67.9 67.9 0 0 1 528 528L48 1008A67.9 67.9 0 0 0 48 1104L240 1296A67.9 67.9 0 0 0 336 1296L528 1104A67.9 67.9 0 0 0 528 1008L48 528A67.9 67.9 0 0 1 48 432L432 48A67.9 67.9 0 0 1 528 48L528 48A67.9 67.9 0 0 1 528 144L48 624A67.9 67.9 0 0 0 48 720L528 1200A67.9 67.9 0 0 1 528 1296L528 1296A67.9 67.9 0 0 1 432 1296L48 912A67.9 67.9 0 0 1 48 816L528 336A67.9 67.9 0 0 0 528 240L336 48A67.9 67.9 0 0 0 240 48L48 240A67.9 67.9 0 0 0 48 336L528 816A67.9 67.9 0 0 1 528 912L144 1296A67.9 67.9 0 0 1 48 1296L48 1296A67.9 67.9 0 0 1 48 1200L528 720A67.9 67.9 0 0 0 528 624L48 144A67.9 67.9 0 0 1 48 48Z"
    }), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "118",
      "textAnchor": "middle"
    }, "Cazenga")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "118",
      "textAnchor": "middle"
    }, "Lobito")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "86",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "118",
      "textAnchor": "middle"
    }, "Cabinda")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "310",
      "textAnchor": "middle"
    }, "Huambo")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "310",
      "textAnchor": "middle"
    }, "Viana")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "278",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "310",
      "textAnchor": "middle"
    }, "Dundo")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "502",
      "textAnchor": "middle"
    }, "Benguela")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "502",
      "textAnchor": "middle"
    }, "Lubango")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "470",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "502",
      "textAnchor": "middle"
    }, "Sumbe")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "662",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "694",
      "textAnchor": "middle"
    }, "Malanje")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "662",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "694",
      "textAnchor": "middle"
    }, "Luena")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "662",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "694",
      "textAnchor": "middle"
    }, "Kilamba")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "854",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "886",
      "textAnchor": "middle"
    }, "Uíge")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "854",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "886",
      "textAnchor": "middle"
    }, "Ondjiva")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "854",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "886",
      "textAnchor": "middle"
    }, "Saurimo")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "1046",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "1078",
      "textAnchor": "middle"
    }, "Catumbela")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "1046",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "1078",
      "textAnchor": "middle"
    }, "Cuito")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "1046",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "1078",
      "textAnchor": "middle"
    }, "Soyo")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "96",
      "cy": "1238",
      "r": "9"
    }), h("text", {
      "x": "96",
      "y": "1270",
      "textAnchor": "middle"
    }, "Moçâmedes")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "288",
      "cy": "1238",
      "r": "9"
    }), h("text", {
      "x": "288",
      "y": "1270",
      "textAnchor": "middle"
    }, "Menongue")), h("g", {
      "className": "h-ponto",
      "data-ponto": ""
    }, h("circle", {
      "cx": "480",
      "cy": "1238",
      "r": "9"
    }), h("text", {
      "x": "480",
      "y": "1270",
      "textAnchor": "middle"
    }, "Ndalatando"))), h("cite", {}, "Desenho inspirado nos sona, tradição do povo Cokwe. Património Cultural Imaterial da Humanidade, UNESCO, 2023."))), h("section", {
      "className": "h-contas",
      "id": "contas",
      "data-screen-label": "Home · Contas"
    }, h("div", {
      "className": "h-dentro"
    }, h("h2", {
      "className": "h-t2"
    }, "Noventa por", h("br", {}), "cento é teu."), h("p", {
      "className": "preview-note preview-calculation"
    }, "Simulação ilustrativa de 90% / 10%. Condições comerciais e de pagamento a confirmar no lançamento."), h("div", {
      "className": "h-contas__g"
    }, h("div", {}, h("p", {
      "className": "h-frase"
    }, "Numa live com ", h("b", {}, v.nMsgs), " de ", h("b", {}, v.cada), ", entram " + v.bruto + "."), h("div", {
      "className": "h-corre"
    }, h("i", {
      "style": {
        "width": v.corridaCheia
      }
    }), h("em", {
      "style": {
        "left": v.corrida
      },
      "aria-hidden": "true"
    }, h("span", {
      "className": "fl-simbolo"
    })), h("input", {
      "type": "range",
      "min": "1",
      "max": "100",
      "value": v.n,
      "onChange": v.mudaN,
      "aria-label": "Mensagens por live",
      "aria-valuetext": v.nMsgs
    })), h("div", {
      "className": "fl-valores",
      "role": "radiogroup",
      "aria-label": "Valor de cada mensagem"
    }, v.valores.map((v, index) => h(React.Fragment, {
      key: index
    }, h("label", {}, h("input", {
      "type": "radio",
      "name": "valor",
      "checked": v.on,
      "onChange": v.vai
    }), v.t))))), h("div", {
      "className": "h-rasga",
      "style": v.rasgo
    }, h("div", {
      "className": "h-rasga__teu"
    }, h("small", {}, "Para ti"), h("strong", {
      "aria-live": "polite"
    }, v.teu)), h("div", {
      "className": "h-rasga__fedha"
    }, h("small", {}, "Fedha,", h("br", {}), "10%"), h("strong", {}, v.nosso)))), h("dl", {
      "className": "h-regras"
    }, h("div", {}, h("dt", {}, "de mensalidade"), h("dd", {}, "A definir")), h("div", {}, h("dt", {}, "entre tocar e ficar disponível"), h("dd", {}, "A definir")), h("div", {}, h("dt", {}, "levantamento mínimo"), h("dd", {}, "A definir")), h("div", {}, h("dt", {}, "por cada levantamento"), h("dd", {}, "A definir"))))), h("section", {
      "className": "h-perg",
      "id": "perguntas",
      "data-screen-label": "Home · Perguntas"
    }, h("div", {
      "className": "h-dentro"
    }, h("h2", {
      "className": "h-t2"
    }, "Antes de ligares a live."), h("div", {}, h("details", {
      "open": true,
      "name": "h-perg"
    }, h("summary", {}, "Tenho de mudar de programa?", h("i", {
      "aria-hidden": "true"
    })), h("p", {}, "Não. O Fedha foi pensado para funcionar com OBS, Streamlabs, TikTok LIVE Studio, PRISM ou CameraFi. A integração está em desenvolvimento.")), h("details", {
      "name": "h-perg"
    }, h("summary", {}, "E se alguém mandar insultos?", h("i", {
      "aria-hidden": "true"
    })), h("p", {}, "O Fedha terá filtros contra links, contactos e palavras bloqueadas. Esta apresentação não envia nenhuma mensagem.")), h("details", {
      "name": "h-perg"
    }, h("summary", {}, "Preciso de documentos para começar?", h("i", {
      "aria-hidden": "true"
    })), h("p", {}, "Os requisitos e a verificação serão definidos com o parceiro de pagamentos antes do lançamento.")), h("details", {
      "name": "h-perg"
    }, h("summary", {}, "Pagaram e a mensagem não tocou. E agora?", h("i", {
      "aria-hidden": "true"
    })), h("p", {}, "O sistema está a ser desenvolvido para acompanhar falhas de entrega; condições e prazos de restituição serão definidos antes do lançamento.")), h("details", {
      "name": "h-perg"
    }, h("summary", {}, "Quem paga vê os meus dados?", h("i", {
      "aria-hidden": "true"
    })), h("p", {}, "O Fedha foi pensado para proteger a identidade e os dados financeiros dos criadores. Não recolhemos dados nesta demonstração."))))), h("section", {
      "className": "h-fim",
      "data-screen-label": "CTA final",
      "ref": v.fim
    }, h("div", {}, h("div", {
      "className": "h-fim__marca",
      "aria-hidden": "true"
    }, h("span", {
      "className": "fl-simbolo"
    })), h("h2", {}, "A tua próxima live", h("br", {}), "vai soar diferente."), h("span", {
      "aria-disabled": "true",
      "className": "preview-disabled"
    }, "Em breve", h("span", {}, h("span", {
      "className": "fl-simbolo"
    }), h("span", {
      "className": "fl-simbolo"
    }))), h("small", {}, "LANÇAMENTO EM PREPARAÇÃO · DEMONSTRAÇÃO GRATUITA")))), h("footer", {
      "className": "h-pe",
      "data-screen-label": "Rodapé"
    }, h("div", {
      "className": "h-dentro"
    }, h("form", {
      "onSubmit": v.visita
    }, h("span", {}, "Vieste mandar uma mensagem?"), h("label", {}, "fedha.live/", h("input", {
      "type": "text",
      "placeholder": "em breve",
      "aria-label": "Nome do streamer",
      "autoComplete": "off",
      "autoCapitalize": "none",
      "disabled": true
    })), h("button", {
      "className": "fl-botao fl-botao--principal",
      "type": "button",
      "disabled": true
    }, "Em breve")), h("div", {
      "className": "h-pe__l"
    }, h("a", {
      "className": "fl-logo",
      "href": "#inicio",
      "aria-label": "Fedha Live, voltar ao início"
    }, h("span", {
      "className": "fl-simbolo"
    }), h("b", {}, "Fedha"), h("span", {}, "LIVE")), h("span", {
      "aria-disabled": "true",
      "className": "preview-disabled"
    }, "Consultar um pedido · em breve"), h("span", {
      "aria-disabled": "true",
      "className": "preview-disabled"
    }, "Regras de conteúdo · em breve"), h("span", {
      "aria-disabled": "true",
      "className": "preview-disabled"
    }, "Termos · em breve"), h("span", {
      "aria-disabled": "true",
      "className": "preview-disabled"
    }, "Privacidade · em breve"), h("span", {
      "aria-disabled": "true",
      "className": "preview-disabled"
    }, "Suporte · em breve")), h("p", {
      "className": "h-pe__f"
    }, "© 2026 CAVINOVA · Fedha Live · Talatona, Luanda. Pré-lançamento."))), h("span", {
      "className": "h-cta h-atalho preview-disabled",
      "ref": v.atalho,
      "aria-disabled": "true"
    }, "Em breve", h("span", {
      "className": "h-cta__bola"
    }, h("span", {
      "className": "fl-simbolo"
    }), h("span", {
      "className": "fl-simbolo"
    }))));
  }
}
