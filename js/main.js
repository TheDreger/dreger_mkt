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

  if (hasGsap) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    /* No celular a barra de endereço recolhe e reaparece conforme você rola.
       Isso dispara um `resize`, e o resize faz o ScrollTrigger remedir TODOS
       os gatilhos no meio da rolagem. É engasgo garantido, e num navegador com
       a barra embaixo (o Brave no iPhone) acontece o tempo todo.

       `ignoreMobileResize` manda ignorar o resize que só mudou a ALTURA num
       aparelho de toque — que é exatamente o caso da barra de endereço.
       Girar a tela muda a largura, então continua remedindo normalmente. */
    window.ScrollTrigger.config({ ignoreMobileResize: true });
  }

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
