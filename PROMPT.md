# PROMPT — Landing page @dregermkt (v2 · creme e preto)

> Cole o conteúdo entre "INÍCIO" e "FIM" no Claude Code, dentro desta pasta, com `DESIGN.md` e `assets/` presentes.
> Substitua antes: `{{WHATSAPP}}` (só dígitos), `{{ANOS}}`, `{{QTD_PROJETOS}}`, `{{RESULTADO_1}}`.

---

## INÍCIO DO PROMPT

Você é um engenheiro front-end sênior com forte repertório editorial. Construa uma **landing page de alta conversão para a marca pessoal @dregermkt**, que vende **criação de sites e landing pages + gestão de tráfego pago** para profissionais de saúde, bem-estar, estética e serviços locais.

### 0. Regras inegociáveis

1. **Leia `DESIGN.md` inteiro antes de escrever qualquer linha**, com atenção especial às seções 2.5 (consequências do fundo claro), 5 (superfícies), 11 (anti-padrões) e 12 (padrões editoriais, com CSS pronto). Não invente valor visual fora dele.
2. **Leia `assets/ASSETS.md`.** Onde a imagem ainda não existir, gere `<div class="ph">` com a proporção correta, fundo `--paper-300` e o caminho final em `data-src`. Nunca use placeholder externo.
3. **Duas cores.** Creme e preto. Nenhuma terceira cor em lugar nenhum, exceto `--danger` em erro de formulário e os mockups de site dentro dos cards de portfólio.
4. **Mobile-first.** CSS base escrito para 360–430px; só depois `@media (min-width: 640px)` e `(min-width: 1024px)`.
5. **Orçamento de motion fechado** (ver seção 4). Nada de WebGL, nada de shader, nada de parallax fora do que está especificado. A elegância desta página vem da quietude.
6. **`prefers-reduced-motion: reduce`** desliga Lenis, parallax e cortina; tudo continua legível e navegável.
7. Todo CTA vai para `https://wa.me/{{WHATSAPP}}?text=` com mensagem contextual à seção.

### 1. Stack

- HTML5 semântico + CSS moderno (custom properties, `clamp()`, `grid`, `:has()`) + JavaScript ES modules. **Sem framework.**
- **GSAP 3 + ScrollTrigger** — único pacote de animação.
- **Lenis** para scroll suave (`lerp: .09`), com `ScrollTrigger.update()` no ticker e `gsap.ticker.lagSmoothing(0)`.
- **Sem Three.js. Sem WebGL. Sem canvas.**
- Estrutura:
  ```
  index.html
  css/  tokens.css  base.css  components.css  sections.css
  js/   main.js  lenis.js  animations.js  modals.js  marquee.js
  assets/  (já existe)
  ```

### 2. Referência de diagramação

Siga a linguagem editorial descrita na seção 12 do `DESIGN.md`: eyebrow com traço, divisor de seção com rótulo e régua, pills em mono, cards hairline uniformes com **um** card invertido por grid, e destaque de título por bloco preto inline (`.mark`).
Densidade: generosa. Muito espaço em branco, poucos elementos por tela, tipo grande.

---

## 3. Seções

O ritmo de inversão é: creme → creme → creme → **PRETO** → creme → creme → **PRETO** → creme → creme → creme → **PRETO (CTA)**. Nunca dois blocos pretos seguidos.

### 3.1 Header
Minimalista, sticky, fundo `--paper-100`, `border-bottom: 1px solid var(--line-dark)`, altura 64px. Sem blur.
Esquerda: `svg/logo-dregermkt.svg` (herda `currentColor`) + a palavra `SITES E TRÁFEGO` em mono `--muted-dim`.
Direita (≥1024px): âncoras + botão primário "Orçamento". Mobile: logo + botão WhatsApp + menu fullscreen preto.
Ao entrar num bloco preto, o header inverte as cores por `ScrollTrigger` + `toggleClass`.

### 3.2 Hero — **tipográfica, sem imagem de fundo**
Fundo `--paper-100` + `svg/noise.svg` (opacity .05, `mix-blend-mode: multiply`).

- Eyebrow com traço: `SITES E TRÁFEGO PAGO PARA QUEM ATENDE PESSOAS`
- H1 em caps, `--fs-display`, peso 700, tracking -0.035em, máximo 3 linhas:
  **"SEU SITE PRECISA VENDER `<span class="mark">`ANTES DA PRIMEIRA CONVERSA`</span>`"**
- Lead (`--fs-lg`, `--graphite`, máx 62ch): "Eu escrevo a copy, desenho a página e coloco o anúncio pra rodar. Você só atende quem chega decidido."
- CTA primário "Quero minha página" + secundário outline "Ver projetos".
- Faixa de 3 pills em mono: `{{QTD_PROJETOS}} SITES ENTREGUES` · `VOCÊ FALA DIRETO COMIGO` · `RESPOSTA NO MESMO DIA`

**Não existe imagem, vídeo ou canvas nesta seção.** O peso vem do tamanho do tipo e do espaço ao redor. Reserve pelo menos 12vh de respiro acima do eyebrow.

### 3.3 Barra de ordem numerada
Bloco `.paper` de largura total, logo abaixo da hero. Rótulo em mono: `SE VOCÊ NÃO SABE POR ONDE COMEÇAR`.
Cinco passos em linha (desktop) / rolagem horizontal com snap (mobile), cada um com quadrado numerado preto + título + subtítulo:
1. **Briefing** — entendo sua oferta
2. **Copy** — escrevo antes de desenhar
3. **Design** — sob medida, não template
4. **Publicação** — domínio, pixel, Analytics
5. **Anúncio** — tráfego rodando

### 3.4 Portfólio
Divisor com rótulo `PROJETOS ENTREGUES`.
Marquee de duas fileiras com os **posters** de `assets/img/portfolio/portfolio-*.webp` (imagem estática, nunca vídeo no marquee), direções opostas, velocidade constante, pausa no hover e no foco, fade lateral com `mask-image` em `--paper-100`.
Cada card: mockup + nome do cliente + nicho em mono `--muted-dim`. Clique abre o modal do projeto.

**Modal do projeto:** roda `assets/video/portfolio-XX-*.mp4` (com fonte `.webm` antes) — mudo, `loop`, `playsinline`, `preload="none"`, `poster` no `.webp`. Play só quando o modal abre; pause ao fechar. Ao lado (ou abaixo, no mobile), o par `-mob.mp4`. Junto: nome, nicho e uma linha de resultado. Com `prefers-reduced-motion`, mostra só o poster.

### 3.5 Serviços — grid com um card invertido
Divisor `COMO EU POSSO TE AJUDAR`. Grid de 4 cards `.paper` (1 col mobile · 2 tablet · 4 desktop), altura igual, CTA alinhado na base.
Anatomia: rótulo mono `SERVIÇO 01` → título em caps → descrição `--muted` → linha de tags outline → `VER DETALHES →` em caps.

1. **LANDING PAGE DE CONVERSÃO** — *card invertido* (fundo `--ink-900`, texto creme). Tags: `7 a 12 dias` · `copy inclusa` · `pixel configurado`
2. **SITE INSTITUCIONAL** — tags: `15 a 25 dias` · `até 6 páginas` · `blog opcional`
3. **TRÁFEGO PAGO (META ADS)** — tags: `gestão mensal` · `relatório quinzenal`
4. **MANUTENÇÃO E OTIMIZAÇÃO** — tags: `mensal` · `PageSpeed` · `backup`

**Modal de serviço:** fundo `--paper-100`, borda `--line-dark-strong`, backdrop `rgba(11,11,11,.55)`, máx 720px. Galeria de 2–3 imagens de `assets/img/servicos/` (swipe no mobile), o que está incluso em bullets, prazo médio, CTA WhatsApp específico.
Obrigatório: `role="dialog" aria-modal="true"`, `aria-labelledby`, foco preso, ESC e backdrop fecham, foco volta ao card de origem, `lenis.stop()` e `overflow:hidden` no body enquanto aberto.

### 3.6 🖤 BLOCO PRETO — Como funciona
Fundo `--ink-900`, `svg/grid-pattern.svg` invertido por `filter: invert(1)` em opacity .35. Entra com a cortina (seção 4).
Eyebrow `MEU PROCESSO` · H2 em caps: "DO BRIEFING AO SITE NO AR, SEM VOCÊ SE PERDER"
Seis passos, cada linha com marcador quadrado creme + `PASSO 0X` em mono + título + descrição:
1. **Briefing estratégico** — entendo seu público, sua oferta e o que trava o agendamento hoje.
2. **Copy** — escrevo o texto da página inteira antes de desenhar qualquer coisa.
3. **Design sob medida** — layout feito para a sua marca, não template trocado de cor.
4. **Build responsivo** — código próprio, rápido, testado em celular real.
5. **Publicação e medição** — domínio, hospedagem, pixel, eventos e Analytics configurados.
6. **Entrega e treino** — acessos, senhas e um vídeo mostrando como mexer.

Linha vertical de progresso à esquerda preenchendo com o scroll (`scaleY` via ScrollTrigger). Mobile: acordeão, um passo aberto por vez.
Este é o único lugar da página onde `.glass` é permitido — use nos cards de destaque, se houver.

### 3.7 Pilares
Divisor `O QUE VOCÊ RECEBE`. Quatro cards `.paper` (1/2/4 colunas). Ícones do sprite: `#i-responsivo`, `#i-design`, `#i-velocidade`, `#i-copy`, em `currentColor`.
1. **Responsividade real** — testado no celular antes de existir no desktop. É de lá que vem a sua audiência.
2. **Design estratégico** — cada bloco responde uma objeção. Nada é decoração.
3. **Carregamento rápido** — página que demora 3s perde metade das visitas. A sua abre antes disso.
4. **Copy persuasiva** — texto que fala como gente e conduz até o botão.

Sem tilt 3D, sem brilho seguindo o mouse. Hover é só troca de fundo e borda, conforme `.paper:hover`.

### 3.8 Números
Divisor `RESULTADO É O QUE IMPORTA`. Três contadores em `--fs-display`, animados uma vez por ScrollTrigger:
`{{QTD_PROJETOS}}` projetos · `{{RESULTADO_1}}` · `100%` das páginas com nota A no PageSpeed.
Se `{{RESULTADO_1}}` vier vazio, **remova a seção inteira** — não invente métrica.

### 3.9 🖤 BLOCO PRETO — Benefícios
Três linhas em `--fs-display`, caps, texto creme, uma por linha, com `+` na frente:
**+ AGENDAMENTOS** · **+ PREVISIBILIDADE** · **+ FATURAMENTO**
Entrada por máscara de linha. Sem parallax horizontal. Nada além do tipo nesta seção.

### 3.10 Sobre
Divisor `QUEM VAI CUIDAR DISSO`. Duas colunas no desktop (foto 5/12, texto 7/12), empilhado no mobile.
Foto `img/perfil/dreger-retrato.webp` em P&B dentro de moldura `.paper` com borda visível.
H2: "MUITO PRAZER, SOU O DREGER."
Texto: "Trabalho com desenvolvimento e marketing há {{ANOS}} anos e escolhi atender poucos clientes por vez, de propósito. Você fala comigo do briefing à publicação — sem atendente no meio, sem projeto empilhado em fila. Sou formado em TI, moro em Salto/SP, e construo cada página do zero: copy, design e código."
*(Substituir por texto próprio a partir do Doc "História e Trajetória".)*

### 3.11 Prova social
Divisor `O QUE OS CLIENTES DIZEM`. Grid de cards `.paper` com os prints de `img/prova/prova-*.webp`.
Dois players de áudio (`video/depoimento-01`, `-02`) com controle customizado: botão play/pause quadrado, barra de progresso de 2px, tempo em mono. Sem forma de onda decorativa. `<audio>` real por baixo, acessível por teclado.

### 3.12 FAQ
Divisor `PERGUNTAS FREQUENTES`. Acordeão numerado `01/` a `06/`, divisória `--line-dark` entre itens, `<button aria-expanded>` + `aria-controls`, um aberto por vez, altura animada por GSAP.
1. **Quanto tempo leva?** — Landing page em 7 a 12 dias úteis a partir do briefing preenchido. Site institucional, de 15 a 25.
2. **Posso pedir alterações?** — Sim. Duas rodadas de ajuste inclusas no prazo do projeto.
3. **Domínio e hospedagem estão inclusos?** — Não, e é de propósito: ficam no seu nome e no seu CPF. Eu indico onde contratar e configuro tudo.
4. **Você também cuida do anúncio?** — Cuido. Pode ser só a página, só o tráfego, ou os dois juntos.
5. **E depois que entra no ar?** — 30 dias de suporte inclusos. Depois existe um plano mensal de manutenção, opcional.
6. **Quanto custa?** — Depende do escopo. Me chama no WhatsApp com duas linhas sobre o seu negócio que eu passo um orçamento no mesmo dia.

### 3.13 Nota
Card `.paper` de largura total. Primeira frase em peso 500: "**Você fala comigo, não com um robô.** Do primeiro oi no WhatsApp até depois da página no ar. Ajuste, dúvida, ideia nova — é só chamar."

### 3.14 🖤 BLOCO PRETO — CTA final
Fundo `--ink-900`. H2 em `--fs-h1`, caps: "SUA PRÓXIMA PÁGINA PODE ESTAR NO AR EM DUAS SEMANAS."
Botão primário grande (fundo creme, texto preto): "QUERO MEU ORÇAMENTO". Abaixo, em mono `--dim-on-dark`: "Resposta no mesmo dia, direto comigo."

### 3.15 Footer
Fundo `--paper-100`, `border-top: 1px solid var(--line-dark)`. Logo à esquerda, wordmark repetido à direita (como no header). Âncoras, Instagram (`#i-instagram`, @dregermkt), WhatsApp (`#i-whatsapp`), Salto/SP, copyright.
Botão flutuante de WhatsApp conforme `DESIGN.md` seção 6.

---

## 4. Motion — orçamento fechado

Exatamente três momentos, mais o básico:

| # | Efeito | Onde | Como |
|---|---|---|---|
| 1 | Entrada da hero | 3.2 | Timeline GSAP: eyebrow → H1 com máscara por linha (`overflow:hidden` + `y:110%`) → lead → CTAs → pills. Total ≤ 1.2s. |
| 2 | Parallax editorial | 3.10 | A foto do "Sobre" sobe 8% mais devagar que a coluna de texto. `scrub: 1`, deslocamento máx 8%. É o **único** parallax da página. |
| 3 | Cortina de inversão | 3.6, 3.9, 3.14 | Ao entrar num bloco preto, `clipPath: inset(100% 0 0 0)` → `inset(0)` com `scrub`. Substitui o corte seco. |

Básico permitido em toda a página: scroll suave (Lenis), reveal de seção (`opacity/y`, stagger 80ms, `start: "top 80%"`, `once: true`), contadores, acordeão, marquee de velocidade constante, transição de modal.

**Proibido:** WebGL, shader, canvas, parallax fora do item 2, tilt 3D, brilho seguindo o mouse, glow, marquee acelerado por scroll, qualquer animação de `box-shadow`, `filter` ou `width`.

---

## 5. Entrega esperada

1. Todos os arquivos da estrutura da seção 1, comentados.
2. `README.md` explicando como rodar, trocar textos e substituir cada imagem.
3. `alt` descritivo em português em toda imagem; `<title>`, meta description, Open Graph (`assets/img/og-image.webp`) e JSON-LD `ProfessionalService`.
4. Checklist final confirmando: duas cores respeitadas ✓, mobile-first ✓, reduced-motion ✓, contraste AA ✓, focus trap no modal ✓, orçamento de motion respeitado ✓, sem `console.error` ✓.

## FIM DO PROMPT
