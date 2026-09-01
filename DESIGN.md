# DESIGN.md — Design System @dregermkt

> Sistema de design da marca pessoal **Dreger** (@dregermkt) — criação de sites, landing pages e tráfego pago para profissionais de saúde, bem-estar, estética e serviços locais.
> Fonte da verdade de qualquer interface da marca. Nenhum valor visual deve ser inventado fora daqui.
>
> **v2 — creme e preto.** Substitui a versão dark-first roxa. Leia a seção 2.5 antes de mexer em qualquer efeito.

---

## 1. Fundamentos da marca

### 1.1 Posicionamento
Não sou agência. Sou um profissional só, e é por isso que o trabalho sai bem feito: você fala comigo, não com um atendente.
Entrego página que carrega rápido, converte e posiciona você como autoridade antes do primeiro contato.

### 1.2 Personalidade
| Eixo | Somos | Não somos |
|---|---|---|
| Tom | direto, humano, conversado | corporativo, "nós da empresa" |
| Prova | número, print, antes/depois | promessa vaga, superlativo vazio |
| Visual | editorial, contrastado, respirado | colorido, poluído, template genérico |
| Ritmo | pausado, com muito espaço em branco | denso, tudo gritando |

### 1.3 Voz (regras de copy)
- 1ª pessoa do singular. "Eu construo", nunca "nossa equipe".
- Frase curta. Verbo forte. Zero adjetivo empilhado.
- Proibido: "solução inovadora", "transformar sua presença digital", "alavancar", "revolucionar", "no mundo digital de hoje".
- Toda seção precisa responder "e daí?" para o cliente.
- CTA sempre na voz do cliente: "Quero meu site", "Quero um orçamento".

---

## 2. Cor

### 2.1 A regra de duas cores
A marca é **creme e preto**. Só isso. Não existe cor de acento.

Quando um sistema tem duas cores, o peso visual precisa vir de outro lugar: tamanho de tipo, espaço em branco, e principalmente **inversão de bloco** (uma seção inteira em preto no meio de seções creme). É essa inversão que faz as vezes de cor de destaque. Use-a com parcimônia — se metade da página for preta, ela deixa de chamar atenção.

### 2.2 Paleta

**Creme (fundo dominante)**
| Token | HEX | Uso |
|---|---|---|
| `--paper-100` | `#FCF9EF` | fundo padrão da página |
| `--paper-200` | `#F4EFE0` | seção alternada, superfície de card |
| `--paper-300` | `#E7E1CE` | superfície elevada, hover, divisória forte |

**Preto (texto sobre creme, e fundo dos blocos invertidos)**
| Token | HEX | Uso |
|---|---|---|
| `--ink-900` | `#0B0B0B` | títulos sobre creme; fundo do bloco invertido |
| `--ink-800` | `#161615` | superfície de card dentro do bloco preto |
| `--ink-700` | `#242422` | superfície elevada dentro do bloco preto |
| `--graphite` | `#3B3B38` | **texto corrido sobre creme** |
| `--muted` | `#6E6C64` | texto secundário, legenda |
| `--muted-dim` | `#97948A` | eyebrow, metadado, placeholder |

**Sobre fundo preto, o creme inverte de papel**
| Token | HEX | Uso |
|---|---|---|
| `--paper-100` | `#FCF9EF` | títulos dentro do bloco preto |
| `--paper-on-dark` | `#DBD6C6` | texto corrido dentro do bloco preto |
| `--dim-on-dark` | `#8B877C` | secundário dentro do bloco preto |

**Linhas**
| Token | Valor | Uso |
|---|---|---|
| `--line-dark` | `rgba(11,11,11,.14)` | divisória e borda sobre creme |
| `--line-dark-strong` | `rgba(11,11,11,.28)` | borda de card e input sobre creme |
| `--line-light` | `rgba(252,249,239,.16)` | divisória dentro do bloco preto |

**Funcional (só formulário)**
`--danger: #B3261E` para erro de validação. É a única exceção às duas cores, e nunca aparece fora de mensagem de erro.

### 2.3 Ritmo de inversão
A página alterna assim, e essa sequência é parte do design:

`creme → creme → **preto** → creme → **preto** → creme → creme → **preto (CTA final)**`

Regra: **nunca dois blocos pretos seguidos**, e no máximo 1/3 da altura total da página em preto.

### 2.4 Contraste (WCAG)
- Corpo sobre creme usa `--graphite` (≈ 9:1). `--muted` só em legenda de 14px+. `--muted-dim` nunca em parágrafo.
- Corpo dentro do bloco preto usa `--paper-on-dark`, não branco puro — branco puro sobre preto cansa a vista em texto longo.
- Botão primário sobre creme: fundo `--ink-900`, texto `--paper-100`.
- Botão primário dentro do bloco preto: fundo `--paper-100`, texto `--ink-900`.
- Foco visível: `outline: 2px solid currentColor; outline-offset: 3px;` — funciona nos dois fundos sem token extra.

### 2.5 O que muda nos efeitos por causa do fundo claro
Isto não é opcional, é consequência técnica da paleta:

1. **Liquid glass só existe dentro de blocos pretos.** Sobre creme, `backdrop-filter` produz um borrão acinzentado sem brilho — parece bug, não premium. Sobre creme use `.paper` (seção 5.2).
2. **O WebGL da hero deixa de ser fundo e vira objeto.** Shader de ruído colorido não tem onde viver num fundo creme. A hero passa a ser creme com um objeto preto renderizado em Three.js (ver 5.3).
3. **Glow lilás, orbes e sombras coloridas saem do sistema.** Sombra sobre creme é quase imperceptível por natureza — não force. Hierarquia sobre claro se faz com **linha e espaço**, não com sombra.
4. **O grão continua, e melhora.** `noise.svg` sobre creme lê como textura de papel. Mantém, em `opacity: .05`, `mix-blend-mode: multiply`.

---

## 3. Tipografia

Com duas cores, o tipo carrega o impacto. Escala mais agressiva do que a versão anterior.

### 3.1 Famílias
```css
--font-display: 'DM Sans', system-ui, sans-serif;   /* títulos e corpo */
--font-mono:    'DM Mono', ui-monospace, monospace; /* eyebrow, número de passo, tag, legenda técnica */
```
Pesos: DM Sans 400 / 500 / 700. DM Mono 400 / 500.

### 3.2 Escala fluida (mobile-first)
| Token | clamp | Uso |
|---|---|---|
| `--fs-display` | `clamp(3rem, 11vw, 8rem)` | frase gigante do bloco de benefícios |
| `--fs-h1` | `clamp(2.25rem, 7vw, 5rem)` | hero |
| `--fs-h2` | `clamp(1.85rem, 5vw, 3.25rem)` | título de seção |
| `--fs-h3` | `clamp(1.25rem, 2.6vw, 1.75rem)` | título de card |
| `--fs-lg` | `clamp(1.05rem, 2vw, 1.3rem)` | lead |
| `--fs-body` | `clamp(1rem, 1.5vw, 1.0625rem)` | corpo |
| `--fs-sm` | `0.875rem` | legenda |
| `--fs-eyebrow` | `0.75rem` | mono, `letter-spacing: .18em`, uppercase |

### 3.3 Regras
- Títulos: `line-height: 1.02`, `letter-spacing: -0.035em`, peso 700.
- Corpo: `line-height: 1.65`, peso 400, `max-width: 62ch`.
- Eyebrow no padrão da marca: `{ COMO FUNCIONA }` — chaves em `--muted-dim`, texto em `--muted`, mono, uppercase.
- **Ênfase sem cor:** a palavra destacada ganha `text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px;` ou vira um bloco invertido inline (fundo `--ink-900`, texto creme, padding lateral 8px). Uma por título, no máximo. Gradiente em texto está proibido nesta versão.
- Nunca centralizar parágrafo com mais de 3 linhas.

---

## 4. Grid, espaçamento e layout

### 4.1 Container
```css
--container: 1200px;
--container-wide: 1440px;
--gutter: clamp(1.25rem, 5vw, 3rem);
```

### 4.2 Grid
- Mobile (<640px): 1 coluna, gutter 20px.
- Tablet (640–1023px): 2 colunas.
- Desktop (≥1024px): 12 colunas, gap 24px. Ritmo editorial da marca: conteúdo em trios.

### 4.3 Escala de espaço (base 4px)
`--sp-1:4 · --sp-2:8 · --sp-3:12 · --sp-4:16 · --sp-5:24 · --sp-6:32 · --sp-7:48 · --sp-8:64 · --sp-9:96 · --sp-10:128 · --sp-11:160`

Padding vertical de seção: `clamp(5rem, 13vw, 11rem)`. Fundo claro pede **mais** respiro que fundo escuro — não economize.

### 4.4 Raio
`--r-sm:6px · --r-md:12px · --r-lg:20px · --r-xl:28px · --r-pill:999px`
Card: `--r-lg`. Botão: `--r-pill`. Imagem: `--r-md`.

---

## 5. Superfícies

### 5.1 `.glass` — liquid glass, **só dentro de bloco preto**
```css
.glass {
  position: relative;
  background: linear-gradient(150deg, rgba(252,249,239,.08), rgba(252,249,239,.02));
  backdrop-filter: blur(22px) saturate(140%);
  -webkit-backdrop-filter: blur(22px) saturate(140%);
  border: 1px solid rgba(252,249,239,.12);
  border-radius: var(--r-lg);
  box-shadow: inset 0 1px 0 rgba(252,249,239,.16), 0 24px 60px -28px rgba(0,0,0,.9);
}
.glass::before {           /* especular seguindo o mouse — GSAP quickTo em --mx/--my */
  content:''; position:absolute; inset:0; border-radius:inherit; pointer-events:none;
  background: radial-gradient(340px circle at var(--mx,50%) var(--my,0%), rgba(252,249,239,.14), transparent 60%);
}
```
Fallback: `@supports not (backdrop-filter: blur(1px))` → fundo sólido `--ink-800` + borda `--line-light`.
Limite: no máximo 6 `.glass` visíveis ao mesmo tempo; nunca em elemento com `transform` contínuo no mobile.

### 5.2 `.paper` — superfície sobre creme
O oposto do glass: sem blur, sem sombra difusa, hierarquia por linha.
```css
.paper {
  background: var(--paper-200);
  border: 1px solid var(--line-dark);
  border-radius: var(--r-lg);
  box-shadow: 0 1px 0 var(--line-dark);     /* linha, não sombra */
  transition: background var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out);
}
.paper:hover { background: var(--paper-300); border-color: var(--line-dark-strong); }
```

### 5.3 Objeto WebGL da hero
Sem fundo shader. Em vez disso: uma forma preta em Three.js flutuando sobre o creme — `MeshStandardMaterial` preto fosco (`roughness: .55`), rotação lenta, reagindo de leve ao mouse por lerp. Silhueta limpa, sem glow, sem partícula colorida. Um único objeto, centralizado ou deslocado para a direita da coluna de texto.
Só carrega em telas ≥ 768px, via `import()` dinâmico, `dpr = min(devicePixelRatio, 1.75)`, `IntersectionObserver` pausando o render fora da viewport. Abaixo de 768px: uma forma SVG estática no mesmo lugar.

---

## 6. Componentes

| Componente | Especificação |
|---|---|
| **Botão primário** | Pill sólido. Sobre creme: fundo `--ink-900`, texto `--paper-100`. Dentro do bloco preto: inverte. Padding `16px 28px`, peso 500, seta que translada 4px no hover, `transform: translateY(-2px)` no hover. Mobile: largura total quando é o único CTA da dobra. |
| **Botão secundário** | Só borda: `1px solid currentColor`, fundo transparente, texto na cor do contexto. No hover, preenche com a cor do texto e inverte o próprio texto. |
| **Card de pilar** | Sobre creme usa `.paper`; dentro do bloco preto usa `.glass`. Ícone SVG 28px `currentColor` no topo, título `--fs-h3`, descrição `--muted`, padding `--sp-6`. |
| **Item de processo** | Marcador quadrado sólido (preto sobre creme, creme sobre preto) · `{ PASSO 0X }` em mono · título · descrição. Mobile vira acordeão. |
| **Card de serviço + modal** | Miniatura + título + "Ver detalhes →". Modal em `--paper-100` com borda `--line-dark-strong` (não glass — modal aparece sobre a página creme). Backdrop `rgba(11,11,11,.55)`. Abre com GSAP: backdrop `opacity` + card `scale .96→1`, `y 24→0`. `role="dialog" aria-modal="true"`, foco preso, ESC e backdrop fecham, `lenis.stop()` enquanto aberto. |
| **Acordeão FAQ** | Numeração `01/` em mono. Ícone + rotaciona 45°. Divisória `--line-dark` entre itens. Altura animada por GSAP. |
| **Marquee de portfólio** | Duas fileiras em direções opostas, lentas, pausa no hover, `--r-md`, fade lateral com `mask-image` na cor do fundo da seção. |
| **Navbar** | Sobre creme: fundo `--paper-100` com `--line-dark` embaixo, sem blur. Ao entrar num bloco preto, inverte as cores via `ScrollTrigger`. 64px, encolhe para 56px após 80px de scroll. Mobile: menu fullscreen preto. |
| **Botão flutuante WhatsApp** | 56px, fundo `--ink-900`, ícone creme, borda `--line-dark`. Sem pulso colorido — o pulso é uma escala sutil de 1 → 1.04. |

---

## 7. Movimento

```css
--ease-out: cubic-bezier(.22,1,.36,1);
--ease-io:  cubic-bezier(.65,.05,.36,1);
--dur-fast: 180ms;  --dur-base: 320ms;  --dur-slow: 620ms;
```

- Entrada padrão: `opacity 0→1` + `y 24px→0`, stagger 80ms.
- Parallax nunca passa de **12%** de deslocamento.
- **Transição entre bloco creme e bloco preto** é o momento de motion mais importante da página: use uma cortina que sobe (`clipPath: inset(100% 0 0 0)` → `inset(0)`) com `scrub`, em vez de um corte seco.
- `prefers-reduced-motion: reduce` → sem Lenis, sem parallax, sem marquee, WebGL congelado em frame estático.
- Scroll suave via Lenis (`lerp: .09`) com `ScrollTrigger.update()` no ticker e `gsap.ticker.lagSmoothing(0)`.
- Animar só `transform` e `opacity`. 60fps é requisito.

---

## 8. Iconografia e imagem
- Ícones: traço 1.5px, cantos arredondados, `currentColor`, viewBox 24×24 (base Lucide). Nunca ícone colorido.
- **Tratamento fotográfico:** preto e branco de alto contraste, sem tint de cor. Fotos coloridas quebram o sistema de duas cores. Aplique `filter: grayscale(1) contrast(1.08)` e, se a foto for muito clara, um leve `brightness(.96)`.
- **Duas exceções, e só elas entram coloridas:**
  1. **Mockups de site** (posters do portfólio e miniaturas de serviço). A cor ali é do trabalho do cliente, não da minha marca. Isolados dentro do card, funcionam como obra emoldurada.
  2. **Retrato do Dreger.** É o rosto da marca e precisa parecer pessoa real — em P&B a seção "Quem faz" perde exatamente o que ela existe para dar, que é confiança. Vai dentro de moldura `.paper` com borda visível, e o tratamento de cor (contraste 1.04, saturação 1.03) é aplicado na conversão do arquivo, não por `filter` no CSS.
- Todo `<img>` com `width`/`height`, `loading="lazy"` (exceto hero), `.webp`.

---

## 9. Acessibilidade e performance (não negociável)
- HTML semântico: `header/nav/main/section/article/footer`, um único `<h1>`.
- Alvo de toque mínimo 44×44px.
- Contraste AA em todo texto; foco visível em todo interativo.
- Lighthouse alvo: Performance ≥ 90 mobile, Acessibilidade ≥ 95, LCP < 2.5s, CLS < 0.05.
- Three.js: `import()` dinâmico, ≥768px, `dpr` limitado, render pausado fora da viewport.

---

## 10. Tokens CSS (copiar para `:root`)
```css
:root{
  --paper-100:#FCF9EF; --paper-200:#F4EFE0; --paper-300:#E7E1CE;
  --ink-900:#0B0B0B; --ink-800:#161615; --ink-700:#242422;
  --graphite:#3B3B38; --muted:#6E6C64; --muted-dim:#97948A;
  --paper-on-dark:#DBD6C6; --dim-on-dark:#8B877C;
  --line-dark:rgba(11,11,11,.14); --line-dark-strong:rgba(11,11,11,.28);
  --line-light:rgba(252,249,239,.16);
  --danger:#B3261E;

  --font-display:'DM Sans',system-ui,sans-serif; --font-mono:'DM Mono',ui-monospace,monospace;

  --sp-1:.25rem; --sp-2:.5rem; --sp-3:.75rem; --sp-4:1rem; --sp-5:1.5rem; --sp-6:2rem;
  --sp-7:3rem; --sp-8:4rem; --sp-9:6rem; --sp-10:8rem; --sp-11:10rem;
  --container:1200px; --container-wide:1440px; --gutter:clamp(1.25rem,5vw,3rem);

  --r-sm:6px; --r-md:12px; --r-lg:20px; --r-xl:28px; --r-pill:999px;

  --ease-out:cubic-bezier(.22,1,.36,1); --ease-io:cubic-bezier(.65,.05,.36,1);
  --dur-fast:180ms; --dur-base:320ms; --dur-slow:620ms;
}
```

---

## 11. Anti-padrões (o que reprova o layout)
1. Qualquer terceira cor. Inclusive "só um verdinho no ícone".
2. `backdrop-filter` sobre fundo creme.
3. Sombra difusa cinza para criar hierarquia sobre creme — use linha.
4. Preto puro `#000` como fundo. O preto da marca é `#0B0B0B`.
5. Branco puro `#FFF` em qualquer lugar. O claro da marca é creme.
6. Foto colorida fora do card de portfólio.
7. Gradiente em texto.
8. Dois blocos pretos seguidos.
9. Emoji no lugar de ícone SVG.
10. Parallax em bloco de texto pequeno.
11. Carrossel automático sem pausa no hover e sem controle por teclado.
12. Qualquer coisa que só funcione no desktop.

---

## 12. Padrões adotados da referência editorial

Extraídos de uma landing creme e preto usada como referência de diagramação. Todos funcionam sem cor de acento.

### 12.1 Eyebrow com traço
Substitui o padrão `{ CHAVES }`. Um risco horizontal de 24px, gap 12px, depois o rótulo em mono uppercase.
```css
.eyebrow{display:flex;align-items:center;gap:12px;font:500 var(--fs-eyebrow)/1 var(--font-mono);
  letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
.eyebrow::before{content:'';width:24px;height:2px;background:currentColor;flex:none}
```

### 12.2 Título com bloco invertido inline
A referência usa marca-texto colorido. Sem acento, o destaque vira inversão:
```css
.mark{background:var(--ink-900);color:var(--paper-100);padding:0 .18em;
  box-decoration-break:clone;-webkit-box-decoration-break:clone}
```
`box-decoration-break: clone` é obrigatório — sem ele, o destaque quebra errado em duas linhas no mobile.
Máximo **uma** marcação por título. Dentro de bloco preto, `.mark` inverte (fundo creme, texto preto).

### 12.3 Pill outline em mono
Faixa de atributos logo abaixo do lead da hero.
```css
.pill{display:inline-flex;align-items:center;padding:8px 16px;border-radius:var(--r-pill);
  border:1px solid var(--line-dark-strong);font:400 var(--fs-sm)/1 var(--font-mono);color:var(--graphite)}
```
Três a quatro por faixa. Não são clicáveis — se forem, viram botão secundário, não pill.

### 12.4 Barra de ordem numerada
Bloco `.paper` largo, logo abaixo da hero, com rótulo em cima e de 3 a 5 passos em linha.
Cada passo: quadrado de 28px com o número em mono (fundo `--ink-900`, texto creme) + título 15px + subtítulo `--muted` 13px.
Desktop: linha única. Mobile: rolagem horizontal com snap, ou 2 colunas. Nunca empilhar em 5 linhas.
Serve como resumo do processo — a seção detalhada de "Como funciona" vem depois.

### 12.5 Divisor de seção com rótulo
Substitui o `<h2>` em seções de listagem.
```css
.divider{display:flex;align-items:center;gap:20px;margin-bottom:var(--sp-6)}
.divider span{font:500 var(--fs-eyebrow)/1 var(--font-mono);letter-spacing:.16em;
  text-transform:uppercase;color:var(--muted);flex:none}
.divider::after{content:'';height:1px;background:var(--line-dark);flex:1}
```
Use `<h2>` de verdade dentro do `span` quando a seção precisar de hierarquia semântica.

### 12.6 Grid de cards com um card invertido
Cards uniformes `.paper`, borda hairline, mesma altura. **Um** card do grid recebe fundo `--ink-900` e conteúdo em creme — é o serviço principal ou a chamada de maior valor. Dentro dele, `.glass` é permitido; nos demais, não.
Anatomia do card: rótulo em mono (`SERVIÇO 01`) → título em caps peso 700 → descrição `--muted` → linha de tags → CTA em caps com seta, alinhado na base.
Regra: **um** card invertido por grid. Dois destroem a hierarquia.

### 12.7 Nota de rodapé em card
Bloco `.paper` de largura total antes do rodapé, texto 15px, primeira frase em peso 500. Usar para a garantia ou o aviso de prazo.

### 12.8 Consequência de motion
A referência tem movimento zero, e é daí que vem a elegância dela. Ao adotar esses padrões, o orçamento de motion da página cai para três momentos:
1. Entrada da hero (máscara de linha no título, stagger nos elementos).
2. Parallax leve do objeto preto da hero.
3. Cortina na transição entre bloco creme e bloco preto.

Mais o scroll suave e as revelações padrão de seção. **Saem do escopo:** parallax em múltiplas seções, shader de fundo, esfera de refração, tilt 3D nos cards, marquee acelerado por scroll. Se algum desses voltar, ele precisa justificar por que merece quebrar a quietude.

**Hover-lift — interação permitida (adição).** O salto de card no hover **não consome orçamento de motion**: ele é resposta direta a uma ação do usuário, não movimento ambiente. O orçamento acima vale para o que se mexe sozinho.

```css
.card-lift{ transition: transform var(--dur-base) var(--ease-out),
                        box-shadow var(--dur-base) var(--ease-out); }
.card-lift:hover, .card-lift:focus-within{
  transform: translateY(-8px);
  box-shadow: 0 24px 40px -18px rgba(11,11,11,.30);
}
/* dentro de bloco preto a sombra some no fundo: entra o filete ciano */
.card-lift--dark:hover, .card-lift--dark:focus-within{
  box-shadow: 0 24px 40px -18px rgba(0,0,0,.6), 0 0 0 1px var(--cyan-500);
}
```

Regras:
1. Vale para **todos** os cards clicáveis da página: serviço, pilar, projeto, atendimento e blocos `.paper` clicáveis.
2. `:focus-within` é obrigatório junto do `:hover` — teclado recebe o mesmo destaque.
3. O destaque de aresta da §13.2 (`box-shadow: 6px 6px 0`) **coexiste** com o salto nos cards de serviço e no de atendimento. **Nunca no marquee de portfólio**, onde o card usa `translateY(-10px) scale(1.025)` e sombra difusa, e o container precisa de `overflow-y: visible` para não cortar o salto.
4. Sob `prefers-reduced-motion: reduce`, salto e sombra somem por completo.

---

## 13. Cor de acento — ciano

A v2 abre **uma** exceção à regra de duas cores. O ciano é frio e a paleta é quente: ele não se mistura com o creme, e é justamente esse choque que faz o acento funcionar.

```css
--cyan-500:#5FE0F0;   /* o acento. Preenchimento sobre creme, texto sobre preto */
--cyan-600:#3FC9DB;   /* hover e pressed */
--cyan-ink:#0B6C7A;   /* ciano escurecido — a ÚNICA forma de ciano em texto sobre creme */
```

### 13.1 A regra de contraste que manda em tudo
`#5FE0F0` sobre creme dá **~1,4:1**. Reprova qualquer texto, e com folga maior do que o acento anterior reprovava. Portanto:

| Contexto | Permitido |
|---|---|
| Sobre creme | ciano como **preenchimento**, com texto `--ink-900` por cima (~14:1) |
| Sobre creme | ciano como **borda ou filete** — sem texto por cima |
| Sobre creme | `--cyan-ink` como **texto** de link ou sublinhado (~5,4:1) |
| Dentro de bloco preto | `--cyan-500` como **texto** (~11:1) e como preenchimento |
| Nunca | `--cyan-500` em texto sobre creme, em ícone sobre creme, ou como fundo de área grande |

### 13.2 Onde o ciano aparece — lista fechada
1. **Botão primário**, sobre creme: fundo `--cyan-500`, texto `--ink-900`. Hover `--cyan-600`. É o principal motivo de existir o acento.
   **1b.** No CTA final, que é bloco preto, o botão também é ciano: ali ele é o ponto mais brilhante da página, e nenhum outro elemento ciano divide a dobra com ele. Nos demais blocos pretos o botão primário continua creme.
2. **Marca-texto do título** (`.mark`): traço de marca-texto ciano cobrindo a base da linha, texto `--ink-900` por cima. Uma por título. Dentro de bloco preto o traço vira preenchimento cheio — ver 13.5.
3. **Destaque de aresta do card** (`.card--cyan`): sombra dura deslocada 6px, sem blur, na aresta direita e inferior. Usada nos cards que vivem sobre fundo preto e no card de atendimento.
4. **Quadrado numerado** da barra de ordem (§12.4): fundo ciano, número preto.
5. **Rótulo e CTA do card invertido** (§12.6): texto `--cyan-500` sobre `--ink-900`.
6. **Barra de progresso** do processo e arco do medidor de performance.

Fora dessa lista, nada é ciano. Ícone sobre creme não é ciano. Eyebrow não é ciano. Borda de card em repouso não é ciano.

### 13.3 Dose
No máximo **dois preenchimentos ciano** visíveis ao mesmo tempo na viewport. Botão e quadrado numerado contam; o traço do marca-texto e o filete da aresta **não contam**, porque não competem por saliência: um é tipografia, o outro só aparece no hover.

Uma sequência numerada (os cinco quadrados da barra de ordem) conta como **um** elemento, não cinco: ela é lida como uma unidade.

### 13.4 Consequência: o motion encolhe
Com um acento salientando o que importa, o movimento perde a função de guiar o olho. O orçamento de §12.8 cai para **dois momentos**:
1. Entrada da hero (máscara de linha no título + stagger).
2. Reveals de seção, discretos: `y: 16px`, `--dur-base`, stagger 60ms.

Sai a cortina na transição para bloco preto. Movimento que o usuário percebe conscientemente é movimento demais neste sistema.

**Única exceção:** o marquee do portfólio continua. Ali o movimento não é decoração — um site rolando dentro do card é a prova do serviço. Velocidade lenta, pausa no hover e no foco.

### 13.5 O marca-texto dentro de bloco preto
Sobre creme, `.mark` é um traço que cobre só a base da linha: o texto fica `--ink-900` e a parte da letra acima do traço cai sobre o creme, que também contrasta. Funciona.

Sobre preto, não funciona. A parte da letra acima do traço cairia sobre o fundo preto: com texto `--ink-900` ela sumiria, e com texto `--paper-100` o pedaço que fica **sobre** a faixa ciano daria 1,2:1. Por isso, dentro de bloco preto o traço vira **preenchimento cheio** (`background-size: 100% 100%`) com texto `--ink-900` — legível do topo à base.

---

## 14. Notas do build v2 (o que a implementação precisou registrar)

Acrescentado durante a migração de `index.html` da v1 para a v2. Nada aqui substitui as seções anteriores — só nomeia o que já estava em prosa, ou registra onde a implementação teve de escolher entre dois pontos do próprio documento.

### 14.1 Tokens novos

| Token | Valor | Por quê |
|---|---|---|
| `--sec-pad` | `clamp(5rem, 13vw, 11rem)` | é o "padding vertical de seção" do §4.3; virou token para não repetir em 14 seções |
| `--nav-h` | `64px` (→ `56px` com `.is-scrolled`) | a altura da navbar do §6 é lida pelo JS (offset de âncora) e pelo CSS de `position: sticky` |
| `--z-base` `1` · `--z-nav` `80` · `--z-fab` `90` · `--z-modal` `100` | escala de camadas | navbar abaixo do botão flutuante; modal acima dos dois |

### 14.2 A hero não tem WebGL

O §5.3 e o §9 descrevem um objeto preto em Three.js na hero, e o §12.8 lista o parallax desse objeto como um dos três momentos de motion. **A hero implementada não tem WebGL nenhum:** é tipografia, espaço e contraste, e o Three.js saiu do projeto por inteiro. A decisão veio do briefing de migração, que é mais recente que o §5.3 e coerente com o §12.8 ("a referência tem movimento zero, e é daí que vem a elegância dela").

Os três momentos de motion que sobraram são:
1. entrada da hero (máscara de linha no `<h1>` + stagger);
2. cortina `clipPath: inset(100% 0 0 0)` → `inset(0)` na entrada de cada bloco preto;
3. scroll suave (Lenis) e as revelações padrão de seção.

Mais o marquee do portfólio em velocidade fixa e o especular do `.glass` nos pilares. **§5.3, §9 (última linha) e §12.8 item 2 precisam ser reescritos** para deixar de descrever a hero WebGL.

### 14.3 Eyebrow: §12.1 vence o §3.3

O §3.3 ainda descreve o eyebrow no padrão `{ CHAVES }`, da v1. O §12.1 o substitui pelo padrão com traço horizontal. A implementação seguiu o §12.1 e as chaves saíram de todo o CSS e HTML — inclusive dos `{ PASSO 0X }` do item de processo. **O §3.3 precisa ser atualizado.**

### 14.4 Contraste: onde o §2.4 teve de vencer o §6

Três ajustes feitos para não reprovar o AA exigido pelo §9. Contraste medido no navegador, contra o fundo realmente pintado atrás de cada nó de texto:

1. **`--muted-dim` (2,9:1 sobre creme) saiu de todo texto sobre fundo claro.** O §2.4 o autoriza para "eyebrow, metadado, placeholder", mas em qualquer tamanho ele reprova AA sobre `--paper-100`. Passou a `--muted` (5,0:1) no nicho do portfólio, no rótulo do medidor, no label de placeholder e no `.mono-dim` do rodapé. Dentro do bloco preto, `.mono-dim` usa `--dim-on-dark` (5,5:1). `--muted-dim` continua no token set, sem uso.
2. **O hover do `.paper` ficou restrito a `a.paper` e `button.paper`.** O §5.2 define `background: var(--paper-300)` no hover; em superfície estática (barra de ordem, nota de rodapé, card do medidor, moldura do retrato) isso só derrubava o contraste do texto `--muted` para 4,0:1, sem nenhum ganho de afordância.
3. **Descrição do card de serviço usa `--graphite`, não `--muted`.** O §6 pede `--muted`, mas o card é clicável e vira `--paper-300` no hover, onde `--muted` cai para 4,0:1. Com `--graphite` são 8,6:1 mesmo no estado de hover, e o §2.4 já manda usar `--graphite` em corpo sobre creme.

Resultado: zero reprovações de AA na página, medidas nó a nó, nos dois fundos.

### 14.5 A logo precisa ser SVG inline

`logo-dregermkt.svg` usa `currentColor` para inverter dentro do bloco preto. Um SVG carregado por `<img src>` não herda `currentColor` da página — renderiza sempre preto. Por isso a logo da navbar e a do rodapé são **SVG inline** no `index.html`, não `<img>`. O arquivo continua na pasta como fonte. `logo-mark.svg` (mobile e favicon) segue como `<img>`, porque já tem cor própria fixa.

### 14.6 Máscara de linha e acento de maiúscula

Com `text-transform: uppercase` e `line-height: 1.02`, o circunflexo de "VOCÊ" era cortado pelo `overflow: hidden` da máscara de linha. A máscara ganhou `padding-top: .2em` com `margin-top: -.2em` — dá altura para o acento sem deslocar a linha.

### 14.7 Estado de UI nunca depende do fim de uma animação

O fechamento do modal era concluído no `onComplete` da timeline do GSAP. Em aba de segundo plano o `requestAnimationFrame` congela, a timeline não termina e o modal ficava aberto com o `overflow: hidden` preso no `<body>`. Agora existe uma rede de segurança de 600ms que conclui o fechamento de qualquer jeito. Regra geral: **animação é cosmética; a troca de estado tem que acontecer sozinha.**

### 14.8 Âmbar: onde a §13.2 e a §13.3 não cabem juntas

A §13.2 lista cinco lugares onde o âmbar aparece. A §13.3 limita a **dois elementos âmbar por viewport**. Em dois pontos da página as duas regras não fecham, e a implementação teve de escolher:

**Marca-texto do título.** Como o CTA da navbar é `.btn--primary`, existe um âmbar **fixo** em toda dobra sobre creme — sobra orçamento para um só. Na hero (navbar + CTA "Quero minha página") e na seção de velocidade (navbar + arco do medidor) a cota já está cheia, então o marca-texto perde a vez, exatamente como manda a §13.3. Para isso existe `.mark--ink`, que devolve a palavra ao bloco invertido preto original da §12.2 — não é cor nova, é o próprio padrão anterior. Em "Sobre" e no CTA final o marca-texto continua âmbar.

**Barra de ordem.** Os cinco quadrados numerados são âmbar por exigência da §13.2 item 3. Contados um a um, são cinco elementos na mesma dobra e a §13.3 reprova. A implementação conta a sequência numerada como **um componente**, não como cinco acentos: ela é lida como uma unidade e não compete por atenção do jeito que dois CTAs competem. **Se a intenção da §13.3 for contar elemento por elemento, essa é a decisão a revisar** — a alternativa é o quadrado em `--paper-300` com o número em `--amber-ink` (5,5:1), que mantém a família quente sem gastar a cota.

### 14.9 O motion encolheu de novo

A cortina de `clipPath` na entrada dos blocos pretos, implementada na rodada anterior por causa da §7 e da §12.8, **foi removida** pela §13.4. Os reveals de seção passaram de `y: 24 / 620ms / stagger 80ms` para `y: 16 / 320ms / stagger 60ms`. A máscara de linha do bloco de benefícios também saiu: a §13.4 restringe esse efeito à hero, e os benefícios passaram a usar o reveal padrão.

Sobraram dois momentos, o marquee e o scroll suave. **A §7 e a §12.8 ainda descrevem o orçamento antigo** (parallax de 12%, cortina como "o momento de motion mais importante da página") e precisam ser reescritos para bater com a §13.4.

### 14.10 Rodada de correções: ciano, arestas e escopo

**O acento virou ciano.** Âmbar saiu. A regra da §13.1 ficou mais severa: `#5FE0F0` sobre creme dá 1,4:1 contra os 1,9:1 do âmbar, então "preenchimento sim, texto nunca" deixou de ser recomendação e virou a única leitura possível. Auditado no navegador: zero ocorrências de texto ciano sobre creme.

**`.glass` deixou de existir.** Era o último resquício da v1. Os pilares passaram a `.surface-dark` (fundo `--ink-800`, borda `--line-light`), o especular de mouse (`--mx`/`--my` + `gsap.quickTo`) saiu do `js/animations.js`, e a classe foi apagada do CSS. Não há mais `backdrop-filter` no projeto.

**Hover de card virou aresta, não cor.** A troca de fundo no hover sumia no card preto — sobre `--ink-900` não existe "um pouco mais escuro". A sombra dura deslocada (`6px 6px 0`) funciona igual nos dois fundos, só trocando `--edge`: preto no card claro, ciano no card escuro. O card não muda de cor.

**Escopo.** Tráfego pago saiu da promessa principal: título, meta description, eyebrow da hero e rodapé falam de criação de site. O card de tráfego continua no grid e o FAQ mantém a pergunta. Manutenção perdeu o card e virou pergunta de FAQ mais uma linha de bullet em cada modal — o grid de serviços tem três cards, e três é melhor que quatro para o ritmo editorial de trios do §4.2.

### 14.11 Bugs de layout encontrados no teste mobile

Testado em 360×800, 390×844 e 414×896, percorrendo a página inteira, abrindo cada modal e o menu.

1. **`--fs-display` travava e cortava o texto.** O `clamp(3rem, 11vw, 8rem)` tinha o mínimo (48px) **maior** que o valor fluido em telas pequenas (11vw = 39,6px em 360). A escala travava em 48px, "+ AGENDAMENTOS" ficava 403px dentro de um container de 305px, e o `overflow: hidden` da seção cortava a palavra sem gerar barra de rolagem — por isso o bug não aparecia numa checagem de overflow. Corrigido para `clamp(2.25rem, 10.5vw, 8rem)`, mais um teto de `min(var(--fs-display), 9.8vw)` na linha do bloco de benefícios, que é a única com `white-space: nowrap`.
2. **Menu mobile incompleto.** O painel ficava com `z-index` abaixo do botão flutuante, não tinha botão de fechar próprio e usava `justify-content: center` sem scroll — com 5 âncoras mais o CTA, os últimos itens saíam da tela. Agora o painel tem `height: 100dvh`, `overflow-y: auto`, `z-index` acima do FAB, botão de fechar `sticky` de 44×44 no topo, links menores, foco preso e ESC devolvendo o foco ao hambúrguer.
3. **Botão flutuante cobrindo o CTA da hero.** Em 360px os botões são de largura total e o FAB caía em cima de "Ver projetos". Ele agora fica escondido enquanto a hero está na tela (`IntersectionObserver`), o que também tira redundância: a hero já tem o próprio CTA.
4. **Alvos de toque abaixo de 44px.** Logo da navbar (19px de altura), logo do rodapé (30px) e links do rodapé (32px). Todos passaram para `min-height: 44px`; o link "FAQ", curto demais, ganhou `min-width: 44px`.
5. **Modal crescendo sem limite.** O card era um bloco único com `overflow-y: auto` e galeria de altura livre. Virou `flex-direction: column` com `max-height: min(88dvh, 900px)`: cabeçalho fixo, corpo rolável (`min-height: 0`, sem o qual o filho de flex não rola), CTA fixo no rodapé. Toda peça de galeria tem `aspect-ratio`.
6. **`100vh` trocado por `100dvh`** em toda a folha, para não quebrar com a barra do navegador no iOS.
