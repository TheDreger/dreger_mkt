/* ==========================================================================
   marquee.js — duas fileiras de portfólio em direções opostas
   · loop infinito em GSAP (xPercent + modifiers wrap), velocidade base fixa
   · pausa no hover e no foco de teclado (DESIGN.md §11.11)
   · sem aceleração por scroll: saiu do orçamento de motion da v2 (§12.8)
   · com prefers-reduced-motion não há loop: a fileira vira scroll manual
   ========================================================================== */

import { prefersReducedMotion } from './main.js';

const BASE_DURATION = 46; // segundos por volta — ritmo pausado da marca

export function initMarquee() {
  const rows = document.querySelectorAll('.marquee');
  if (!rows.length) return;

  rows.forEach((row) => setupRow(row));
}

function setupRow(row) {
  const track = row.querySelector('.marquee__track');
  if (!track) return;

  // 1. duplica os cards para o loop ter conteúdo contínuo.
  //    A cópia é invisível para leitores de tela e para o Tab.
  const originals = [...track.children];
  const copy = document.createDocumentFragment();

  originals.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.setAttribute('tabindex', '-1');
    copy.appendChild(clone);
  });

  track.appendChild(copy);

  // 2. reduced-motion: sem loop, sem scrub — só scroll horizontal manual
  if (prefersReducedMotion() || !window.gsap) {
    row.style.overflowX = 'auto';
    return;
  }

  const dir = Number(row.dataset.dir || -1); // -1 ← · 1 →

  // 3. loop base: metade da largura (a outra metade é a cópia)
  const loop = window.gsap.to(track, {
    xPercent: dir * -50,
    duration: BASE_DURATION,
    ease: 'none',
    repeat: -1,
    modifiers: {
      xPercent: window.gsap.utils.wrap(
        dir < 0 ? -50 : 0,
        dir < 0 ? 0 : 50
      )
    }
  });

  // posição inicial da fileira que anda para a direita
  if (dir > 0) window.gsap.set(track, { xPercent: -50 });

  // 4. pausa no hover e no foco
  const pause = () => loop.pause();
  const play = () => loop.play();

  row.addEventListener('pointerenter', pause);
  row.addEventListener('pointerleave', play);
  row.addEventListener('focusin', pause);
  row.addEventListener('focusout', play);

  // economiza CPU quando a seção não está na tela
  window.ScrollTrigger.create({
    trigger: row,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => (self.isActive ? loop.play() : loop.pause())
  });
}
