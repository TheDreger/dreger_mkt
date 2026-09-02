/* ==========================================================================
   animations.js — todo o motion scroll-driven da página
   Orçamento de motion da v2 (DESIGN.md §13.4) — DOIS momentos, só:
     1. entrada da hero (máscara de linha no título + stagger)
     2. reveals de seção, discretos: y 16px, --dur-base, stagger 60ms
   Mais o scroll suave (Lenis) e o marquee do portfólio, a única exceção:
   ali o movimento é a prova do serviço, não decoração.
   Saíram do escopo: parallax, tilt 3D, cortina de clipPath no bloco preto,
   marquee acelerado por scroll, máscara de linha fora da hero.
   Regra: anima SÓ transform e opacity. prefers-reduced-motion desliga tudo
   (main.js nem chega a chamar estas funções).
   ========================================================================== */

import { prefersReducedMotion, mqDesktop } from './main.js';

const gsap = () => window.gsap;
const ST = () => window.ScrollTrigger;

/* --------------------------------------------------------------------------
   Utilitário: quebra um elemento em linhas mascaradas.
   Preserva elementos internos (ex.: <span class="mark">).
   Retorna os <span> internos, que são o alvo do y:110% → 0.
   -------------------------------------------------------------------------- */
export function splitLines(el) {
  const words = [];

  // 1. cada palavra (e cada elemento filho) vira um <span class="w"> inline-block
  const frag = document.createDocumentFragment();
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(/(\s+)/).forEach((chunk) => {
        if (!chunk) return;
        if (/^\s+$/.test(chunk)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span');
        w.className = 'w';
        w.style.display = 'inline-block';
        w.textContent = chunk;
        frag.appendChild(w);
        words.push(w);
      });
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const clone = node.cloneNode(true);
      clone.classList.add('w');
      clone.style.display = 'inline-block';
      frag.appendChild(clone);
      words.push(clone);
    }
  });

  el.replaceChildren(frag);

  // 2. agrupa as palavras por offsetTop → uma linha por grupo
  const lines = [];
  let current = null;
  let lastTop = null;

  words.forEach((w) => {
    const top = Math.round(w.offsetTop);
    if (lastTop === null || Math.abs(top - lastTop) > 4) {
      current = [];
      lines.push(current);
      lastTop = top;
    }
    current.push(w);
  });

  // 3. reconstrói: .line-mask (overflow hidden) > span (o que se move)
  const out = document.createDocumentFragment();
  const inners = [];

  lines.forEach((line) => {
    const mask = document.createElement('span');
    mask.className = 'line-mask';
    mask.style.display = 'block';
    mask.style.overflow = 'hidden';

    const inner = document.createElement('span');
    inner.style.display = 'block';
    line.forEach((w, i) => {
      inner.appendChild(w);
      if (i < line.length - 1) inner.appendChild(document.createTextNode(' '));
    });

    mask.appendChild(inner);
    out.appendChild(mask);
    inners.push(inner);
  });

  el.replaceChildren(out);
  return inners;
}

/* ==========================================================================
   1. Navbar — encolhe depois de 80px de scroll
   ========================================================================== */
export function initNavbar() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  ST().create({
    start: 'top -80',
    end: 99999,
    toggleClass: { targets: nav, className: 'is-scrolled' }
  });

  // ao passar sobre um bloco preto a navbar inverte (DESIGN.md §6).
  // Contador, porque duas seções escuras podem se sobrepor no refresh.
  const darks = gsap().utils.toArray('.section--dark');

  // Duas zonas independentes, porque a navbar mora no topo da viewport e o
  // botão flutuante no rodapé: um bloco preto pode cobrir um e não o outro.
  const zona = (className, start, end) => {
    /* Conjunto, não contador.

       Com contador, um trigger que dispara isActive duas vezes seguidas — o que
       acontece no ScrollTrigger.refresh() que roda quando as fontes carregam —
       somava 2 para uma seção só. Ao sair, voltava para 1 e a classe ficava
       grudada: a navbar seguia invertida sobre fundo claro, ou seja, creme
       sobre creme. Não sumia, ficava ilegível — e só às vezes, porque depende
       do refresh coincidir com a seção escura.

       Registrar a seção num Set é idempotente: entrar duas vezes é entrar uma. */
    const ativas = new Set();
    const alvo = className === 'is-over-dark' ? [nav, document.documentElement] : [document.documentElement];

    darks.forEach((section) => {
      ST().create({
        trigger: section,
        start,
        end,
        onToggle: (self) => {
          if (self.isActive) ativas.add(section);
          else ativas.delete(section);
          alvo.forEach((el) => el.classList.toggle(className, ativas.size > 0));
        }
      });
    });
  };

  // topo: inverte a navbar
  zona('is-over-dark',
    () => `top ${nav.offsetHeight + 20}`,
    () => `bottom ${nav.offsetHeight + 20}`);

  // rodapé: inverte o botão flutuante de WhatsApp
  zona('is-dark-bottom', 'top bottom-=120', 'bottom bottom-=60');
}

/* ==========================================================================
   2. Reveal padrão de todas as seções
   ========================================================================== */
const REVEAL_Y = 16;      // era 24 — DESIGN.md §13.4
const REVEAL_DUR = 0.32;  // --dur-base, era --dur-slow
const REVEAL_STAGGER = 0.06; // era 0.08

export function initReveals() {
  /* IntersectionObserver, e não um ScrollTrigger por elemento.

     Havia 47 reveals soltos na página. Cada um virava um ScrollTrigger, e o
     ScrollTrigger precisa MEDIR cada gatilho: no boot ele fazia 47 leituras de
     layout em sequência, dentro de uma tarefa só. Era essa a travada da entrada
     da hero — a animação começava exatamente enquanto a thread estava presa
     medindo elementos que ainda nem estavam na tela. Cada refresh (fonte que
     carrega, barra do navegador que recolhe) pagava a conta de novo.

     O IntersectionObserver faz a mesma pergunta — "já entrou na tela?" — fora
     da thread principal e sem medir nada no boot. Os gatilhos da página caem
     de 51 para 21 — sobram só os que de fato precisam de posição contínua:
     navbar, passos, FAQ, contadores e medidor.

     A animação em si continua idêntica: mesmo y, mesma duração, mesmo
     stagger, mesmo `once`. Só mudou quem avisa a hora. */
  const io = new IntersectionObserver((entradas, obs) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      obs.unobserve(entrada.target);      // `once: true` do ScrollTrigger
      entrada.target.__revelar();
    });
  }, {
    // `top 80%` do ScrollTrigger: dispara quando o topo do elemento cruza 80%
    // da altura da tela. Encolher a margem de baixo em 20% dá o mesmo ponto.
    rootMargin: '0px 0px -20% 0px'
  });

  const observar = (alvo, revelar) => {
    alvo.__revelar = revelar;
    io.observe(alvo);
  };

  gsap().utils.toArray('[data-stagger]').forEach((group) => {
    const items = group.querySelectorAll('.reveal');
    if (!items.length) return;

    observar(group, () => gsap().fromTo(items,
      { opacity: 0, y: REVEAL_Y },
      {
        opacity: 1, y: 0, duration: REVEAL_DUR, ease: 'power3.out',
        stagger: REVEAL_STAGGER,
        // clearProps: sem isto o GSAP deixa um `transform: translate(0,0)`
        // inline no card, e o inline vence o `:hover` do CSS — o salto do
        // item 10 simplesmente não acontecia em nada que fosse `.reveal`.
        clearProps: 'transform'
      }));
  });

  // reveals soltos (que não estão dentro de um [data-stagger])
  gsap().utils.toArray('.reveal').forEach((el) => {
    if (el.closest('[data-stagger]')) return;

    observar(el, () => gsap().fromTo(el,
      { opacity: 0, y: REVEAL_Y },
      {
        opacity: 1, y: 0, duration: REVEAL_DUR, ease: 'power3.out',
        clearProps: 'transform'   /* idem: libera o :hover do CSS */
      }));
  });
}

/* ==========================================================================
   3. Hero — timeline de entrada (≤ 1.4s no total)
   ========================================================================== */
export function initHeroIntro() {
  const title = document.getElementById('hero-title');
  const items = gsap().utils.toArray('[data-hero]');
  if (!items.length) return;

  const lines = title ? splitLines(title) : [];

  const tl = gsap().timeline({ defaults: { ease: 'power3.out' } });

  /* Tempos encolhidos ~35%, mantendo a forma.

     O Speed Index mede quanto tempo a tela leva para PARAR de mudar. Enquanto
     as linhas do titulo sobem, a primeira dobra esta mudando, e cada quadro
     conta contra a nota. No celular o titulo quebra em seis linhas: com o
     stagger antigo a ultima so assentava 1,24s depois do inicio.

     O LCP nao muda com isto -- medi: ele e registrado quando o h1 PINTA, junto
     com o FCP, e nao quando a animacao termina. Quem ganha e o Speed Index.

     A coreografia e a mesma: eyebrow, linhas mascaradas, apoio, botoes, lista.
     So o relogio ficou mais rapido. */
  tl.from('[data-hero="1"]', { opacity: 0, y: 16, duration: 0.28 })
    .from(lines, { yPercent: 110, duration: 0.44, stagger: 0.04 }, '-=0.12')
    .from('[data-hero="3"]', { opacity: 0, y: 20, duration: 0.34 }, '-=0.28')
    .from('[data-hero="4"]', { opacity: 0, y: 20, duration: 0.34 }, '-=0.22')
    .from('[data-hero="5"] li', { opacity: 0, y: 14, duration: 0.3, stagger: 0.05 }, '-=0.2');

  return tl;
}

/* ==========================================================================
   4. Contadores (números e medidor)
   ========================================================================== */
function formatCount(v, el) {
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const n = Math.round(v);
  const body = el.dataset.sep === 'true' ? n.toLocaleString('pt-BR') : String(n);
  return prefix + body + suffix;
}

export function initCounters() {
  gsap().utils.toArray('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const obj = { v: 0 };

    gsap().to(obj, {
      v: target,
      duration: 1.6,
      ease: 'power2.out',
      snap: { v: 1 },
      onUpdate: () => { el.textContent = formatCount(obj.v, el); },
      scrollTrigger: { trigger: el, start: 'top 85%', once: true }
    });
  });
}

/* ==========================================================================
   5. Medidor de performance — arco SVG de 0 a 98
   ========================================================================== */
export function initGauge() {
  const bar = document.getElementById('gauge-bar');
  if (!bar) return;

  const r = Number(bar.getAttribute('r'));
  const circ = 2 * Math.PI * r;

  bar.style.strokeDasharray = String(circ);
  bar.style.strokeDashoffset = String(circ);

  gsap().to(bar, {
    strokeDashoffset: circ * (1 - 0.98),
    duration: 1.6,
    ease: 'power2.out',
    scrollTrigger: { trigger: '#gauge', start: 'top 85%', once: true }
  });
}

/** Estado final do medidor sem animar (reduced-motion / sem GSAP). */
export function paintGaugeStatic() {
  const bar = document.getElementById('gauge-bar');
  if (!bar) return;
  const r = Number(bar.getAttribute('r'));
  const circ = 2 * Math.PI * r;
  bar.style.strokeDasharray = String(circ);
  bar.style.strokeDashoffset = String(circ * 0.02);
}

/** Valor final dos contadores sem animar. */
export function paintCountersStatic() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    el.textContent = formatCount(Number(el.dataset.count), el);
  });
}

/* ==========================================================================
   6. Processo — linha de progresso + acordeão no mobile
   ========================================================================== */
export function initSteps() {
  const steps = document.getElementById('steps');
  if (!steps) return;

  const fill = document.getElementById('steps-fill');
  const items = [...steps.querySelectorAll('.step')];

  // linha vertical que preenche conforme o scroll
  if (fill && !prefersReducedMotion()) {
    gsap().fromTo(fill, { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: steps, start: 'top 70%', end: 'bottom 70%', scrub: 0.5 }
    });
  } else if (fill) {
    fill.style.transform = 'scaleY(1)';
  }

  // marca o passo ativo enquanto passa pelo meio da tela
  items.forEach((step) => {
    ST().create({
      trigger: step,
      start: 'top 65%',
      end: 'bottom 65%',
      onToggle: (self) => step.classList.toggle('is-active', self.isActive)
    });
  });

  // acordeão: só no mobile/tablet (<1024px). No desktop tudo fica aberto.
  const buttons = items.map((s) => s.querySelector('.step__head'));

  function syncMode() {
    const isDesktop = mqDesktop().matches;

    buttons.forEach((btn, i) => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (isDesktop) {
        btn.setAttribute('aria-expanded', 'true');
        panel.style.height = 'auto';
      } else {
        const open = i === 0;
        btn.setAttribute('aria-expanded', String(open));
        panel.style.height = open ? 'auto' : '0px';
      }
    });

    ST().refresh();
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (mqDesktop().matches) return; // desktop não colapsa
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      buttons.forEach((other) => {
        const panel = document.getElementById(other.getAttribute('aria-controls'));
        const shouldOpen = other === btn && !isOpen;
        other.setAttribute('aria-expanded', String(shouldOpen));
        animateHeight(panel, shouldOpen);
      });
    });
  });

  mqDesktop().addEventListener('change', syncMode);
  syncMode();
}

/* ==========================================================================
   7. Acordeão do FAQ — um aberto por vez, altura animada por GSAP
   ========================================================================== */
export function initFaq() {
  const list = document.getElementById('faq-list');
  if (!list) return;

  const buttons = [...list.querySelectorAll('.faq__btn')];

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      buttons.forEach((other) => {
        const panel = document.getElementById(other.getAttribute('aria-controls'));
        const shouldOpen = other === btn && !isOpen;
        other.setAttribute('aria-expanded', String(shouldOpen));
        animateHeight(panel, shouldOpen);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Altura animada (ou instantânea, com reduced-motion)
   -------------------------------------------------------------------------- */
export function animateHeight(panel, open) {
  if (!panel) return;

  if (prefersReducedMotion() || !window.gsap) {
    panel.style.height = open ? 'auto' : '0px';
    return;
  }

  gsap().killTweensOf(panel);

  if (open) {
    gsap().set(panel, { height: 'auto' });
    const h = panel.offsetHeight;
    gsap().fromTo(panel, { height: 0 }, {
      height: h, duration: 0.42, ease: 'power3.out',
      onComplete: () => { panel.style.height = 'auto'; ST().refresh(); }
    });
  } else {
    gsap().to(panel, {
      height: 0, duration: 0.32, ease: 'power2.inOut',
      onComplete: () => ST().refresh()
    });
  }
}
