/* ==========================================================================
   lenis.js — scroll suave sincronizado com o ScrollTrigger (DESIGN.md §7)
   lerp: 0.09 · wheelMultiplier: 1 · gsap.ticker.lagSmoothing(0)
   Com prefers-reduced-motion o Lenis nem chega a ser criado.
   ========================================================================== */

import { prefersReducedMotion } from './main.js';

/** Instância única. Fica null quando o movimento está desligado. */
export let lenis = null;

/**
 * O Lenis existe para suavizar a RODA DO MOUSE. Ele nasce com
 * `syncTouch: false` — de propósito, porque no toque a inércia nativa do
 * sistema é melhor. Só que num celular não existe roda: lá ele não suaviza
 * absolutamente nada, e mesmo assim custa um laço de requestAnimationFrame
 * permanente mais um ScrollTrigger.update a cada evento de scroll.
 *
 * Era custo puro, e num aparelho fraco é justamente onde dói. O mesmo teste
 * que a folha de estilo usa para os efeitos de hover decide aqui.
 */
function ponteiroGrosso() {
  return !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function initLenis() {
  if (prefersReducedMotion() || typeof window.Lenis === 'undefined') return null;
  if (ponteiroGrosso()) return null;

  lenis = new window.Lenis({
    lerp: 0.09,
    wheelMultiplier: 1,
    smoothWheel: true,
    // no touch o scroll nativo é melhor (inércia do sistema + menos jank)
    syncTouch: false
  });

  // Lenis dirige o ScrollTrigger; o ticker do GSAP dirige o Lenis.
  lenis.on('scroll', window.ScrollTrigger.update);

  window.gsap.ticker.add((time) => lenis.raf(time * 1000));
  window.gsap.ticker.lagSmoothing(0);

  return lenis;
}

/** Trava o scroll (usado pelo modal). Seguro de chamar sem Lenis. */
export function stopScroll() {
  if (lenis) lenis.stop();
  document.body.classList.add('is-locked');
}

/** Libera o scroll. */
export function startScroll() {
  if (lenis) lenis.start();
  document.body.classList.remove('is-locked');
}

/**
 * Rolagem por âncora — usa o Lenis quando existe, senão o scroll nativo.
 * @param {string} hash  ex.: '#servicos'
 */
export function scrollToHash(hash) {
  const target = document.querySelector(hash);
  if (!target) return;

  // A distância que a âncora precisa descontar é onde a navbar TERMINA na
  // tela, não a altura dela. As duas coisas divergiram quando a navbar passou
  // a descer abaixo da barra de status: num aparelho com notch e barra de
  // endereço embaixo, offsetHeight ignora a folga e o título parava atrás dela.
  // A navbar é `position: fixed`, então o bottom do rect já é medido a partir
  // do topo do viewport — é exatamente o número que queremos.
  const nav = document.getElementById('nav');
  const offset = -((nav ? nav.getBoundingClientRect().bottom : 76) + 24);

  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.1 });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: 'auto' });
  }
}
