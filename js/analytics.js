/* ==========================================================================
   analytics.js — Google Analytics 4.

   Por que um arquivo em vez do snippet colado em cada página: o ID de medição
   mora AQUI e em nenhum outro lugar, do mesmo jeito que o número do WhatsApp
   mora no whatsapp.js. Trocar de propriedade é editar uma constante, não caçar
   string em três documentos — e três cópias é onde uma delas fica para trás.

   Este arquivo roda nas TRÊS páginas, inclusive na política de privacidade.
   O pixel da Meta não: ele é publicidade, é de terceiro e serve para remarketing
   fora daqui, então rastrear com ele justamente a página que explica o
   rastreamento seria contraditório. O GA4 é medição de primeira parte, do
   próprio site, declarada na política — é a distinção que a LGPD enxerga, e por
   isso as duas regras diferentes não são incoerência.

   Carregado com `defer`: nenhum número de audiência vale atrasar o primeiro
   paint. Roda depois do HTML analisado e antes do DOMContentLoaded.
   ========================================================================== */

/** A propriedade. Único lugar do código onde o ID aparece. */
const GA_ID = 'G-WDWGJN1H3Q';

// dataLayer + gtag: a forma canônica do Google. `arguments` de propósito —
// o gtag depende de receber o objeto arguments, não um array.
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
window.gtag = gtag;

gtag('js', new Date());

gtag('config', GA_ID, {
  // O IP anônimo já é padrão no GA4 e não precisa de flag. O que precisa ser
  // dito é isto: sem sinais de publicidade, o GA4 para de alimentar públicos
  // de remarketing do Google. Quem faz remarketing aqui é o pixel da Meta, e
  // a política declara só ele — então manter os dois desligados é o que faz o
  // documento continuar verdadeiro.
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});

// O gtag.js vem do googletagmanager, e entra DEPOIS do load, na primeira folga
// do navegador. Mesma razão do pixel: medido, ele custa ~240ms de thread
// principal, e nenhum número de audiência vale um engasgo na primeira dobra.
// Também aqui nada se perde — o dataLayer acima já guardou 'js' e 'config',
// e o gtag.js processa a fila inteira quando chega.
function carregarTag() {
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

/* Mesmo gatilho do pixel da Meta em index.html: a primeira interacao de
   verdade, ou 10s -- o que vier antes. O index.html explica por que 10 e nao 5. A folga do navegador logo apos o load
   parece um bom momento, mas e justamente a janela em que o PageSpeed mede
   travamento, e o gtag.js sozinho tem 171KB. Nada se perde: 'js' e 'config'
   ja estao no dataLayer, e o gtag.js processa a fila inteira quando chega. */
function agendar() {
  const TETO = 10000;
  const eventos = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'];
  const opcoes = { once: true, passive: true, capture: true };
  const relogio = setTimeout(disparar, TETO);

  function disparar() {
    clearTimeout(relogio);
    eventos.forEach((e) => window.removeEventListener(e, disparar, opcoes));
    carregarTag();
  }

  eventos.forEach((e) => window.addEventListener(e, disparar, opcoes));
}

if (document.readyState === 'complete') agendar();
else window.addEventListener('load', agendar, { once: true });
