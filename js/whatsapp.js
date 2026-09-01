/* ==========================================================================
   whatsapp.js — fonte única de tudo que é WhatsApp na página.

   Duas razões para este módulo existir:

   1. O NÚMERO mora aqui e em nenhum outro lugar do código. Trocar de linha
      é editar uma constante, não caçar string por dez arquivos.
   2. Toda URL passa por encodeURIComponent(). Mensagem com acento, vírgula,
      interrogação ou "?" no meio quebra o link se for concatenada crua —
      e todas as mensagens da tabela têm acento.

   As mensagens são a tabela de WHATSAPP-CTAS.md, palavra por palavra. Cada
   origem tem a sua: dá para saber de onde a pessoa veio só de ler a primeira
   linha da conversa. Para editar uma delas, mexa SÓ no WA_MESSAGES abaixo.

   As CHAVES do WA_MESSAGES são também os valores de `content_name` que vão
   para o Meta Pixel. Um vocabulário só: renomear uma chave aqui renomeia a
   origem na mensagem e no evento ao mesmo tempo, sem risco de sair de sincronia.
   ========================================================================== */

/** O número. Único lugar do código onde ele aparece. */
const PHONE = '5511993459024';

/**
 * Monta o link do WhatsApp com a mensagem já codificada.
 * @param {string} message  texto que vai pré-preenchido na conversa
 * @returns {string} URL pronta para o href
 */
export function waLink(message) {
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
}

/* --------------------------------------------------------------------------
   Uma chave por origem (WHATSAPP-CTAS.md).
   Limite de ~120 caracteres por mensagem: acima disso o WhatsApp trunca a
   pré-visualização em alguns aparelhos.
   -------------------------------------------------------------------------- */
export const WA_MESSAGES = {
  // O CTA do header e o do menu fullscreen são o MESMO elemento em telas
  // diferentes — mesma origem, mesma mensagem. Não é repetição indevida.
  header: 'Oi Danilo, tudo bem? Cheguei pelo seu site e queria um orçamento.',

  hero: 'Oi Danilo, tudo bem? Quero uma página para o meu negócio.',

  // "Gostei dos projetos" (o carrossel convenceu, mas não abriu nenhum modal)
  // é diferente de `projeto` abaixo, que identifica o trabalho exato.
  portfolio_cta: 'Oi Danilo, tudo bem? Gostei dos projetos do seu site e queria um orçamento.',

  servico_landing: 'Oi Danilo, tudo bem? Vi o serviço de landing page e quero saber mais.',
  servico_institucional: 'Oi Danilo, tudo bem? Vi o serviço de site institucional e quero saber mais.',
  servico_trafego: 'Oi Danilo, tudo bem? Vi o serviço de tráfego pago e quero saber mais.',

  // {NOME_DO_PROJETO} é trocado em runtime — ver projectMessage().
  projeto_modal: 'Oi Danilo, tudo bem? Vi o projeto do(a) {NOME_DO_PROJETO} no seu site e queria algo parecido.',

  performance: 'Oi Danilo, tudo bem? Quero uma página rápida como a que você mostra no site.',
  atendimento: 'Oi Danilo, tudo bem? Queria falar direto com você sobre um projeto.',
  cta_final: 'Oi Danilo, tudo bem? Quero começar meu projeto. Pode me passar um orçamento?',
  float_whatsapp: 'Oi Danilo, tudo bem?',
  rodape: 'Oi Danilo, tudo bem? Queria tirar uma dúvida sobre criação de site.',

  // Página de erro (404.html). É a única mensagem que serve para duas coisas:
  // abre a conversa e ainda avisa que existe link quebrado no site.
  erro_404: 'Oi Danilo, tudo bem? Cliquei num link do seu site que não abriu. Pode me ajudar?'
};

/**
 * Mensagem do modal de projeto, com o nome do projeto aberto.
 * O nome vem do MESMO objeto que preenche o título do modal (PROJECTS, em
 * modals.js) — não existe segunda lista de nomes para sair de sincronia.
 * @param {string} nome  ex.: 'Instituto Barbato'
 */
export function projectMessage(nome) {
  return WA_MESSAGES.projeto_modal.replace('{NOME_DO_PROJETO}', nome);
}

/* ==========================================================================
   Meta Pixel — eventos de conversão

   UM evento só (`Contact`) para TODO clique de WhatsApp, com a origem em
   `content_name`. Oito eventos distintos dividiriam o volume e travariam o
   algoritmo da Meta na fase de aprendizado; um evento com parâmetro dá
   volume para otimizar e segmentação para ler o relatório.
   ========================================================================== */

/**
 * Dispara o evento de contato.
 * @param {string} origin  chave de origem (as mesmas do WA_MESSAGES)
 * @param {object} [extra] parâmetros adicionais, ex.: { content_category }
 */
export function trackContact(origin, extra = {}) {
  if (typeof window.fbq !== 'function') return;   // pixel bloqueado ou ainda carregando
  window.fbq('track', 'Contact', { content_name: origin, ...extra });
}

/**
 * Dispara ViewContent na abertura de um modal (serviço ou projeto).
 * Uma vez por abertura — quem chama é o openModal, não o render.
 * @param {string} name  chave do serviço ou nome do projeto
 * @param {object} [extra]
 */
export function trackViewContent(name, extra = {}) {
  if (typeof window.fbq !== 'function') return;
  window.fbq('track', 'ViewContent', { content_name: name, ...extra });
}

/**
 * Liga o disparo de `Contact` em qualquer link de WhatsApp da página.
 *
 * Delegado no document, e não um listener por elemento, porque o CTA do modal
 * é montado em runtime: com delegação ele entra sozinho, sem ninguém lembrar
 * de religar nada.
 *
 * A origem sai de `data-wa-origin` — posto pelo initWhatsApp nos links
 * estáticos e pelo modals.js no CTA do modal.
 *
 * Sem preventDefault e sem setTimeout de propósito: o link abre em nova aba
 * (`target="_blank"`), esta aba continua viva e o beacon do fbq sai normal.
 * Segurar o clique só adicionaria atraso perceptível sem ganhar nada.
 */
function initContactTracking() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-wa-origin]');
    if (!link) return;

    const extra = link.dataset.waCategory
      ? { content_category: link.dataset.waCategory }
      : {};

    trackContact(link.dataset.waOrigin, extra);
  });
}

/**
 * Preenche o href de todo elemento com [data-wa="<chave>"].
 *
 * O href NÃO existe no HTML de propósito: ali ele seria string crua com o
 * número repetido em onze lugares, que é exatamente o que este módulo evita.
 * Roda como primeira coisa do boot, sem depender de GSAP nem de nada externo.
 */
export function initWhatsApp() {
  document.querySelectorAll('[data-wa]').forEach((el) => {
    const msg = WA_MESSAGES[el.dataset.wa];

    if (!msg) {
      console.warn(`[whatsapp] chave desconhecida em data-wa: "${el.dataset.wa}"`);
      return;
    }

    el.href = waLink(msg);
    el.target = '_blank';
    el.rel = 'noopener';

    // a chave também é a origem do evento de pixel
    el.dataset.waOrigin = el.dataset.wa;
  });

  initContactTracking();
}
