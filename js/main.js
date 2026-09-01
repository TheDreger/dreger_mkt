/* ==========================================================================
   main.js — ponto de entrada. Orquestra todos os módulos.

   Ordem: utilidades → Lenis → animações → marquee → modais.
   Sem WebGL: a hero da v2 é tipografia pura (DESIGN.md §2.5).
   Nada de movimento com prefers-reduced-motion: reduce (DESIGN.md §7).
   ========================================================================== */

/* --------------------------------------------------------------------------
   Utilidades compartilhadas (function declarations: seguras em import cíclico)
   -------------------------------------------------------------------------- */

const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
const MQ_TABLET = window.matchMedia('(min-width: 640px)');
const MQ_DESKTOP = window.matchMedia('(min-width: 1024px)');

export function prefersReducedMotion() { return RM.matches; }
export function mqTablet() { return MQ_TABLET; }
export function mqDesktop() { return MQ_DESKTOP; }

/* --------------------------------------------------------------------------
   Imports dos módulos
   -------------------------------------------------------------------------- */
import { initWhatsApp } from './whatsapp.js';
import { initLenis, scrollToHash } from './lenis.js';
import {
  initNavbar, initReveals, initHeroIntro,
  initCounters, initGauge, initSteps, initFaq,
  paintCountersStatic, paintGaugeStatic, animateHeight
} from './animations.js';
import { initMarquee } from './marquee.js';
import { initModals } from './modals.js';

/* ==========================================================================
   Boot
   ========================================================================== */
function boot() {
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const reduced = prefersReducedMotion();

  if (hasGsap) window.gsap.registerPlugin(window.ScrollTrigger);

  // Primeiro de tudo, e fora de qualquer condicional: os links de WhatsApp
  // são o caminho de conversão da página. Não podem depender do GSAP, que vem
  // de CDN e pode falhar.
  initWhatsApp();

  // ano do rodapé
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  initMenu();
  initAnchors();
  initOrderBar();
  initCookie();
  initFab();
  initModals();
  initMarquee();

  if (hasGsap) {
    initNavbar();
    initSteps();
    initFaq();

    if (reduced) {
      // sem movimento: nada é animado, então nada pode ficar em opacity 0.
      // Tirar a classe `js` desliga o estado inicial dos reveals no CSS —
      // não dependemos só do @media, que pode divergir em teste/emulação.
      document.documentElement.classList.remove('js');
      paintCountersStatic();
      paintGaugeStatic();
    } else {
      initLenis();
      initReveals();
      initHeroIntro();
      initCounters();
      initGauge();
    }

    // depois que as fontes carregam, as alturas mudam — recalcula os gatilhos
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => window.ScrollTrigger.refresh());
    }
  } else {
    // sem GSAP (CDN fora do ar): a página continua legível e navegável
    document.documentElement.classList.remove('js');
    paintCountersStatic();
    paintGaugeStatic();
    initPlainAccordions();
  }
}

/* ==========================================================================
   Menu fullscreen mobile — clipPath circular a partir do botão + stagger
   ========================================================================== */
function initMenu() {
  const burger = document.getElementById('burger');
  const menu = document.getElementById('navmenu');
  if (!burger || !menu) return;

  const closeBtn = document.getElementById('navmenu-close');
  const links = menu.querySelectorAll('.navmenu__link, .navmenu__meta > *');
  const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let open = false;

  // origem do círculo = centro do botão hambúrguer
  let cx = 0;
  let cy = 0;

  function setOrigin() {
    const r = burger.getBoundingClientRect();
    cx = Math.round(r.left + r.width / 2);
    cy = Math.round(r.top + r.height / 2);
    menu.style.setProperty('--cx', `${cx}px`);
    menu.style.setProperty('--cy', `${cy}px`);
  }

  function toggle(next) {
    open = next;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.dataset.open = String(open);
    menu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('is-locked', open);

    setOrigin();

    const radius = Math.round(Math.hypot(window.innerWidth, window.innerHeight) * 1.1);
    const clip = (r) => `circle(${r}px at ${cx}px ${cy}px)`;

    if (prefersReducedMotion() || !window.gsap) {
      menu.style.clipPath = clip(open ? radius : 0);
      if (open) closeBtn?.focus({ preventScroll: true });
      return;
    }

    window.gsap.killTweensOf([menu, links]);

    if (open) {
      closeBtn?.focus({ preventScroll: true });

      window.gsap.fromTo(menu,
        { clipPath: clip(0) },
        { clipPath: clip(radius), duration: 0.62, ease: 'power3.out' });

      window.gsap.fromTo(links,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', stagger: 0.06, delay: 0.14 });
    } else {
      window.gsap.to(menu, { clipPath: clip(0), duration: 0.42, ease: 'power2.inOut' });
    }
  }

  burger.addEventListener('click', () => toggle(!open));
  closeBtn?.addEventListener('click', () => { toggle(false); burger.focus(); });

  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) toggle(false);
  });

  document.addEventListener('keydown', (e) => {
    if (!open) return;

    if (e.key === 'Escape') { toggle(false); burger.focus(); return; }

    // foco preso dentro do painel enquanto ele está aberto
    if (e.key === 'Tab') {
      const itens = [...menu.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!itens.length) return;

      const primeiro = itens[0];
      const ultimo = itens[itens.length - 1];

      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    }
  });

  // ao passar para desktop o menu deixa de existir
  mqDesktop().addEventListener('change', (e) => { if (e.matches && open) toggle(false); });
}

/* ==========================================================================
   Aviso de cookies (LGPD)
   O pixel da Meta grava cookie, então o visitante precisa ser avisado. Faixa
   discreta, uma vez só, escolha guardada em localStorage.
   ========================================================================== */
const COOKIE_KEY = 'dregermkt:cookies-ok';

function initCookie() {
  const bar = document.getElementById('cookie');
  const ok = document.getElementById('cookie-ok');
  if (!bar || !ok) return;

  // localStorage pode lançar (janela anônima, site data bloqueado). Se não dá
  // para ler, o certo é MOSTRAR o aviso — o silêncio não vale como consentimento.
  let jaAceitou = false;
  try { jaAceitou = localStorage.getItem(COOKIE_KEY) === '1'; } catch { /* mostra */ }
  if (jaAceitou) return;

  /**
   * Publica a altura da faixa. Consomem: o FAB, que sobe o equivalente
   * (components.css §15), e o `body`, que ganha o mesmo tanto de padding-bottom
   * para o último bloco do documento poder rolar acima da faixa.
   */
  const medir = () => {
    document.documentElement.style.setProperty(
      '--cookie-h',
      bar.hidden ? '0px' : `${bar.offsetHeight}px`
    );
  };

  // A faixa entra no LAYOUT agora, não na hora de aparecer — ela já nasce fora
  // da tela (transform: translateY(100%)), então continua invisível. O que muda
  // é que a altura dela fica reservada desde a primeira pintura, e o FAB e o fim
  // do documento nunca precisam se mexer depois. Publicar `--cookie-h` só no
  // fim empurraria os dois com a página parada, que é o que o CLS mede.
  bar.hidden = false;
  medir();

  /* ------------------------------------------------------------------------
     QUANDO mostrar.

     A faixa é fixa no rodapé (§4) e o CTA da hero termina a ~70px do fim da
     viewport no celular — menos do que qualquer faixa com o texto do §4 ocupa
     (~82px no mínimo, com 3 linhas). Os dois requisitos do §4 não cabem juntos
     na chegada: ou a faixa cobre o CTA mais importante da página, ou espera.

     Ela espera. Fica no ar enquanto os 1,5s já passaram E o CTA da hero não
     divide espaço com ela — na prática, aparece no primeiro scroll e recolhe
     sozinha se o visitante voltar ao topo. O aviso continua chegando cedo e
     sozinho, sem custar o clique que a página inteira existe para conseguir.

     É toggle e não um "mostrar uma vez" de propósito: com o latch, voltar ao
     topo trazia o CTA de volta para baixo da faixa. Como a faixa entra e sai
     pela mesma transição de transform, o recolhimento é lido como intenção, não
     como piscada.
     ------------------------------------------------------------------------ */
  const ctasHero = document.querySelector('.hero__ctas');

  /* Histerese. Entrar e sair no MESMO pixel faz a faixa piscar: parado em cima
     da fronteira, um tremor de rolagem de meia dúzia de pixels — trackpad,
     inércia do celular — liga e desliga a faixa sem parar. Com a folga, ela só
     entra quando o CTA já subiu 48px acima da faixa, e só sai quando ele de
     fato invade. Entre os dois limites, nada acontece. */
  const FOLGA = 48;

  /**
   * true quando nenhum CTA da hero divide espaço com a faixa.
   * @param {number} folga  margem exigida acima da faixa, em px
   */
  const heroLivre = (folga) => {
    if (!ctasHero) return true;
    const r = ctasHero.getBoundingClientRect();
    const topoDaFaixa = window.innerHeight - bar.offsetHeight;
    return r.bottom <= topoDaFaixa - folga || r.top >= window.innerHeight;
  };

  let prazoCumprido = false;
  let dispensada = false;

  const sincronizar = () => {
    if (dispensada || !prazoCumprido) return;

    const visivel = bar.classList.contains('is-visible');
    if (!visivel && heroLivre(FOLGA)) bar.classList.add('is-visible');
    else if (visivel && !heroLivre(0)) bar.classList.remove('is-visible');
  };

  // um teste por frame: o scroll dispara dezenas de vezes por segundo e
  // getBoundingClientRect força layout.
  let frame = 0;
  function agendar() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; sincronizar(); });
  }

  const fechar = () => {
    dispensada = true;
    window.removeEventListener('scroll', agendar);
    bar.classList.remove('is-visible');
    try { localStorage.setItem(COOKIE_KEY, '1'); } catch { /* segue sem gravar */ }

    const sumir = () => {
      bar.hidden = true;
      document.documentElement.style.setProperty('--cookie-h', '0px');
    };

    if (prefersReducedMotion()) sumir();
    else bar.addEventListener('transitionend', sumir, { once: true });
  };

  ok.addEventListener('click', fechar);
  window.addEventListener('resize', () => { medir(); sincronizar(); }, { passive: true });
  window.addEventListener('scroll', agendar, { passive: true });

  setTimeout(() => { prazoCumprido = true; sincronizar(); }, 1500);
}

/* ==========================================================================
   Barra de ordem (item 6) — quando os cinco passos não cabem, a fileira vira
   um scroller horizontal. Um scroller sem conteúdo focável dentro não entra
   na ordem de Tab em todos os browsers, então os últimos passos ficariam
   inalcançáveis por teclado. `tabindex="0"` só enquanto ela rola: no desktop
   ela é um grid de 5 colunas e não precisa de parada de Tab.
   ========================================================================== */
function initOrderBar() {
  const list = document.querySelector('.order__list');
  if (!list) return;

  const card = list.closest('.order');

  const sync = () => {
    const rola = list.scrollWidth > list.clientWidth + 1;
    card?.classList.toggle('is-scrollable', rola);
    if (rola) {
      list.setAttribute('tabindex', '0');
      // SEM role="group" aqui. O elemento é um <ol>, cujo papel implícito é
      // `list` — trocar por `group` tira dos <li> o pai que eles exigem, e o
      // leitor de tela deixa de anunciar "lista de 5 itens". Um <ol> aceita
      // aria-label direto, então o rótulo abaixo já resolve sozinho o que o
      // role="group" tentava resolver.
      list.setAttribute('aria-label', 'Etapas do processo — role para o lado para ver todas');
    } else {
      list.removeAttribute('tabindex');
      list.removeAttribute('aria-label');
    }
  };

  // fade e dica de arraste só fazem sentido enquanto ainda há passo escondido
  const fade = () => {
    const fim = list.scrollLeft >= list.scrollWidth - list.clientWidth - 2;
    card?.classList.toggle('is-end', fim);
  };

  sync();
  fade();
  list.addEventListener('scroll', fade, { passive: true });
  window.addEventListener('resize', () => { sync(); fade(); }, { passive: true });
}

/* ==========================================================================
   Botão flutuante de WhatsApp
   Fica escondido enquanto a hero está na tela: ali ele cobriria o CTA da
   dobra, e a hero já tem o próprio botão. IntersectionObserver em vez de
   ScrollTrigger para funcionar mesmo sem GSAP.
   ========================================================================== */
function initFab() {
  const fab = document.getElementById('fab');
  const hero = document.querySelector('.hero');
  if (!fab || !hero || !('IntersectionObserver' in window)) return;

  fab.classList.add('is-hidden');

  new IntersectionObserver(([entry]) => {
    fab.classList.toggle('is-hidden', entry.isIntersecting);
  }, { threshold: 0.35 }).observe(hero);
}

/* ==========================================================================
   Âncoras — rolagem pelo Lenis, com offset da navbar
   ========================================================================== */
function initAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const hash = a.getAttribute('href');
    if (!hash || hash === '#' || hash === '#conteudo') return;

    a.addEventListener('click', (e) => {
      if (!document.querySelector(hash)) return;
      e.preventDefault();
      scrollToHash(hash);
      history.replaceState(null, '', hash);
    });
  });
}

/* ==========================================================================
   Acordeões sem GSAP (fallback): abrem e fecham na marra
   ========================================================================== */
function initPlainAccordions() {
  document.querySelectorAll('.faq__btn, .step__head').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isOpen));
      animateHeight(panel, !isOpen);
    });
  });
}

/* ==========================================================================
   Start
   ========================================================================== */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
