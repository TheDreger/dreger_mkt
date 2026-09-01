/* ==========================================================================
   modals.js — modal único, reaproveitado por serviços (3.5) e portfólio (3.3)
   Acessibilidade obrigatória:
     role="dialog" aria-modal="true" · aria-labelledby
     foco preso · ESC fecha · backdrop fecha · foco volta ao card de origem
     body com overflow:hidden e lenis.stop() enquanto aberto
   ========================================================================== */

import { prefersReducedMotion } from './main.js';
import { waLink, WA_MESSAGES, projectMessage, trackViewContent } from './whatsapp.js';
import { stopScroll, startScroll } from './lenis.js';

/* --------------------------------------------------------------------------
   Conteúdo dos SERVIÇOS.
   Para trocar texto, mexa só aqui.
   Cada serviço tem UMA imagem (assets/img/servicos/), exibida em largura
   total no modal. Manutenção não tem card no grid: virou pergunta no FAQ
   e uma linha de bullet em cada serviço.
   -------------------------------------------------------------------------- */
const SERVICES = {
  landing: {
    eyebrow: 'Serviço',
    img: 'assets/img/servicos/landing.webp',
    title: 'Landing page de conversão',
    lead: 'Uma página com um objetivo só: fazer a pessoa certa te chamar no WhatsApp.',
    bullets: [
      'Copy da página inteira escrita por mim',
      'Design sob medida, feito primeiro no celular',
      'Blocos de prova social e quebra de objeção',
      'Formulário ou WhatsApp com mensagem pré-preenchida',
      'Pixel, eventos e Analytics configurados',
      'Duas rodadas de ajuste inclusas',
      'Manutenção mensal opcional depois da entrega'
    ],
    meta: [['Prazo', '3 a 7 dias, dependendo do projeto'], ['Suporte', '30 dias inclusos']],
    zap: WA_MESSAGES.servico_landing
  },

  site: {
    eyebrow: 'Serviço',
    img: 'assets/img/servicos/siteinstitucional.webp',
    title: 'Site institucional',
    lead: 'Sua empresa explicada em poucas telas, com autoridade e caminho claro para o contato.',
    bullets: [
      'Até 5 páginas (home, serviços, sobre, contato e uma livre)',
      'Estrutura pensada para busca no Google',
      'Página de cada serviço com CTA próprio',
      'Integração com WhatsApp, Instagram e mapa',
      'Painel simples para você trocar textos e fotos',
      'Vídeo de treino na entrega',
      'Manutenção mensal opcional depois da entrega'
    ],
    meta: [['Prazo', '7 a 15 dias, dependendo do projeto'], ['Suporte', '30 dias inclusos']],
    zap: WA_MESSAGES.servico_institucional
  },

  trafego: {
    eyebrow: 'Serviço',
    img: 'assets/img/servicos/trafegopago.webp',
    title: 'Tráfego pago (Meta Ads)',
    lead: 'Anúncio rodando para quem está perto de você e pode comprar hoje.',
    bullets: [
      'Conta de anúncio e Business Manager configurados no seu nome',
      'Públicos por região, interesse e comportamento',
      'Criativos e textos dos anúncios escritos por mim',
      'Pixel e eventos de conversão medindo de verdade',
      'Otimização semanal com base no que o número mostra',
      'Relatório mensal em linguagem simples',
      'Verba do anúncio paga direto à Meta, sem passar por mim',
      'Manutenção do site incluída enquanto a campanha roda'
    ],
    meta: [['Prazo', 'Anúncio no ar em 7 dias'], ['Verba', 'Varia conforme o cliente e o objetivo — definimos juntos antes de começar']],
    zap: WA_MESSAGES.servico_trafego
  }
};

/* --------------------------------------------------------------------------
   Conteúdo do PORTFÓLIO.
   `slug` é o nome do arquivo em assets/video/ e assets/img/portfolio/.
   `desktopPoster: false` → ainda não existe o poster desktop desse projeto.
   -------------------------------------------------------------------------- */
const PROJECTS = {
  '01': { name: 'Instituto Barbato', niche: 'Saúde', slug: 'portfolio-01-instituto-barbato', video: true },
  '02': { name: 'Método Impacto', niche: 'Infoproduto', slug: 'portfolio-02-metodo-impacto', video: true },
  '03': { name: 'Grupo Xadrez', niche: 'Serviços', slug: 'portfolio-03-grupo-xadrez', video: true },
  '04': { name: 'Deivide Bartholomeu', niche: 'Marca pessoal', slug: 'portfolio-04-deivide-bartholomeu', video: true },
  '05': { name: 'Barbato Bio', niche: 'Saúde', slug: 'portfolio-05-barbato-bio', video: true },
  '06': { name: 'Estética Zezinho', niche: 'Estética automotiva', slug: 'portfolio-06-estetica-zezinho', video: true },
  '07': { name: 'Gabriela Guimarães Makeup', niche: 'Beleza', slug: 'portfolio-07-gabriela-guimaraes', video: false },
  '08': { name: 'Diamante Nails', niche: 'Beleza', slug: 'portfolio-08-diamante-nails', video: true }
};

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

let modal, card, backdrop, lastFocused = null, onKeydown = null;

export function initModals() {
  modal = document.getElementById('modal');
  if (!modal) return;

  card = modal.querySelector('.modal__card');
  backdrop = modal.querySelector('.modal__backdrop');

  /* Abrir — DELEGADO no document, nunca um listener por card.

     O marquee duplica os cards com cloneNode(true) para o loop infinito, e
     cloneNode NÃO copia event listener. Como o initMarquee roda depois daqui,
     um listener por elemento pegava só os originais: metade dos cards em tela
     é cópia e não abria nada. No celular, onde quase sempre há uma cópia sob o
     dedo, isso aparecia como "o modal só abre no segundo toque".

     Com delegação o clone entra sozinho, porque quem ouve é o document e o que
     identifica o card é o data-attribute — que o cloneNode copia. */
  document.addEventListener('click', (e) => {
    const servico = e.target.closest('[data-service]');
    if (servico) { openModal(serviceContent(servico.dataset.service), servico); return; }

    const projeto = e.target.closest('[data-project]');
    if (projeto) openModal(projectContent(projeto.dataset.project), projeto);
  });

  // fechar
  modal.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });
}

/* --------------------------------------------------------------------------
   Montagem do conteúdo
   -------------------------------------------------------------------------- */

/** `key` é 'landing' | 'site' | 'trafego'; vira a chave de origem do pixel. */
const SERVICE_ORIGIN = {
  landing: 'servico_landing',
  site: 'servico_institucional',
  trafego: 'servico_trafego'
};

function serviceContent(key) {
  const s = SERVICES[key];
  if (!s) return null;

  // item 4: UMA imagem, em banner 16/9 no topo do painel. Sem grid de
  // galeria e sem slot vazio — era ele que inflava a altura do modal.
  const banner = s.img
    ? `<img src="${s.img}" alt="Exemplo de ${s.title}" loading="lazy" decoding="async">`
    : '';

  return {
    eyebrow: s.eyebrow,
    title: s.title,
    lead: s.lead,
    banner,
    gallery: '',
    bullets: s.bullets,
    meta: s.meta,
    zap: s.zap,
    origin: SERVICE_ORIGIN[key],
    viewName: SERVICE_ORIGIN[key]
  };
}

function projectContent(id) {
  const p = PROJECTS[id];
  if (!p) return null;

  const poster = `assets/img/portfolio/${p.slug}.webp`;

  // Só a gravação do CELULAR. O par desktop saiu: é de lá que quase nenhum
  // cliente chega, o vídeo largo empurrava a lista para fora da tela, e um
  // projeto (05) nem tinha o arquivo desktop — a fonte dava 404 calado.
  // Sem gravação (07, que não tem par mobile): o poster sozinho.
  const gallery = p.video
    ? `
      <!-- preload="metadata", não "none": com "none" o WebKit do iOS nem
           inicializa o elemento e NÃO desenha o poster — e se o autoplay
           estiver bloqueado (Modo de Baixo Consumo, por exemplo) o visitante
           via só uma caixa vazia. "metadata" custa alguns KB e garante que o
           print da página apareça mesmo sem o vídeo rodar. -->
      <span class="ph--tall">
        <video muted loop playsinline preload="metadata"
               poster="assets/img/portfolio/${p.slug}-mob.webp"
               aria-label="Gravação da página de ${p.name} no celular">
          <source src="assets/video/${p.slug}-mob.webm" type="video/webm">
          <source src="assets/video/${p.slug}-mob.mp4" type="video/mp4">
        </video>
      </span>`
    : `<span class="ph--shot"><img src="${poster}" alt="Página de ${p.name}" loading="lazy" decoding="async"></span>`;

  return {
    eyebrow: 'Projeto',
    title: p.name,
    banner: '',
    lead: 'Página construída do briefing ao ar: copy, design, build e publicação.',
    gallery,
    phone: p.video,   // peça única e vertical: limita pela altura, não pela largura
    bullets: [
      'Copy e estrutura escritas para o público do cliente',
      'Layout desenhado a partir do celular',
      'Publicação com domínio, pixel e Analytics no ar'
    ],
    meta: [['Nicho', p.niche], ['Entrega', 'Página no ar']],
    // p.name é o mesmo dado que vai para o título do modal: uma lista só,
    // impossível de sair de sincronia. Vale para a mensagem e para o pixel.
    zap: projectMessage(p.name),
    origin: 'projeto_modal',
    category: p.name,
    viewName: p.name
  };
}


/* --------------------------------------------------------------------------
   Abrir / fechar
   -------------------------------------------------------------------------- */
function openModal(data, trigger) {
  if (!data) return;

  lastFocused = trigger || document.activeElement;

  modal.querySelector('#modal-eyebrow').textContent = data.eyebrow;
  modal.querySelector('#modal-title').textContent = data.title;
  modal.querySelector('#modal-lead').textContent = data.lead;
  const ban = modal.querySelector('#modal-banner');
  ban.innerHTML = data.banner || '';

  const gal = modal.querySelector('#modal-gallery');
  gal.innerHTML = data.gallery;
  gal.classList.toggle('modal__gallery--phone', !!data.phone);

  modal.querySelector('#modal-list').innerHTML = data.bullets.map((b) => `
    <li><svg class="icon" aria-hidden="true"><use href="assets/svg/icons.svg#i-check"/></svg><span>${b}</span></li>
  `).join('');

  modal.querySelector('#modal-meta').innerHTML = data.meta
    .map(([k, v]) => `<span>${k}: <b>${v}</b></span>`).join('');

  const cta = modal.querySelector('#modal-cta');
  cta.href = waLink(data.zap);
  cta.dataset.waOrigin = data.origin;

  // só o modal de projeto carrega categoria; o de serviço tem que limpar a
  // do modal anterior, senão o dataset fica grudado entre aberturas
  if (data.category) cta.dataset.waCategory = data.category;
  else delete cta.dataset.waCategory;

  // ViewContent: uma vez por abertura
  trackViewContent(data.viewName);

  modal.dataset.open = 'true';
  modal.setAttribute('aria-hidden', 'false');
  modal.querySelector('.modal__body').scrollTop = 0;
  stopScroll();

  playModalVideos();

  // animação de entrada (DESIGN.md §6)
  if (prefersReducedMotion() || !window.gsap) {
    backdrop.style.opacity = '1';
    card.style.opacity = '1';
  } else {
    window.gsap.timeline()
      .to(backdrop, { opacity: 1, duration: 0.32, ease: 'power2.out' })
      .fromTo(card,
        { opacity: 0, scale: 0.96, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: 'power3.out' }, '-=0.2');
  }

  // foco no primeiro elemento útil, dentro do card
  const first = card.querySelector(FOCUSABLE);
  if (first) first.focus({ preventScroll: true });

  onKeydown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') trapFocus(e);
  };

  document.addEventListener('keydown', onKeydown);
}

function closeModal() {
  if (!modal || modal.dataset.open !== 'true') return;

  document.removeEventListener('keydown', onKeydown);
  onKeydown = null;

  let done = false;
  let safety = 0;

  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(safety);

    modal.dataset.open = 'false';
    modal.setAttribute('aria-hidden', 'true');
    modal.querySelector('#modal-gallery').replaceChildren(); // solta os vídeos
    modal.querySelector('#modal-banner').replaceChildren();
    startScroll();
    if (lastFocused) lastFocused.focus({ preventScroll: true });
    lastFocused = null;
  };

  if (prefersReducedMotion() || !window.gsap) {
    backdrop.style.opacity = '0';
    card.style.opacity = '0';
    finish();
    return;
  }

  window.gsap.timeline({ onComplete: finish })
    .to(card, { opacity: 0, scale: 0.96, y: 16, duration: 0.24, ease: 'power2.in' })
    .to(backdrop, { opacity: 0, duration: 0.24, ease: 'power2.in' }, '-=0.16');

  // Rede de segurança: o rAF do GSAP congela em aba de segundo plano. Sem isto,
  // fechar o modal e trocar de aba deixaria a página travada em overflow:hidden
  // com o modal aberto. O estado nunca pode depender do fim da animação.
  safety = setTimeout(finish, 600);
}

/** Prende o Tab dentro do card. */
function trapFocus(e) {
  const items = [...card.querySelectorAll(FOCUSABLE)]
    .filter((el) => el.offsetParent !== null);
  if (!items.length) return;

  const first = items[0];
  const last = items[items.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

/** Vídeo do modal só roda se o usuário não pediu menos movimento. */
function playModalVideos() {
  if (prefersReducedMotion()) return;

  modal.querySelectorAll('#modal-gallery video').forEach((v) => {
    v.play().catch(() => { /* autoplay bloqueado: fica no poster */ });
  });
}
