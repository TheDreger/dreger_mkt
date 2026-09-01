# ALTERACOES.md — migração da landing para o design system v2 (creme, preto e âmbar)

> Cole no Claude Code o trecho entre "INÍCIO DO PROMPT" e "FIM DO PROMPT", com a pasta `dregermkt` aberta e a página já existente.
> Não é uma reconstrução. É uma migração cirúrgica de uma página pronta.

---

## INÍCIO DO PROMPT

A landing page em `index.html` já está construída e funcionando. Ela segue a **v1** do design system (dark-first, acento lilás, motion pesado). O `DESIGN.md` foi reescrito para a **v2 — creme e preto**, com a §12 (padrões editoriais) e a §13 (cor de acento âmbar) novas.

Sua tarefa é **migrar a página existente para a v2**, alterando o mínimo necessário. Não reescreva arquivos do zero, não mude a ordem das seções, não mexa em copy que não esteja listada abaixo, não renomeie classes que não precisem mudar.

**Leia primeiro:** `DESIGN.md` inteiro, com atenção a §2 (cor), §2.5 (o que muda nos efeitos), §5 (superfícies), §12 (padrões editoriais) e **§13 (âmbar — a regra de contraste da §13.1 manda em tudo)**. Se algo abaixo divergir do `DESIGN.md`, o `DESIGN.md` vence.

---

### 1. `css/tokens.css` — trocar a paleta

**Remover por completo:** `--ink-950`, `--ink-600`, `--line-soft`, `--line-strong`, toda a família `--lilac-*`, `--white`, `--mist`, `--grad-lilac`, `--grad-text`, `--grad-fade`, `--glow-lilac`, `--glow-soft`.

**Adicionar:** `--paper-100 #FCF9EF`, `--paper-200 #F4EFE0`, `--paper-300 #E7E1CE`, `--graphite #3B3B38`, `--paper-on-dark #DBD6C6`, `--dim-on-dark #8B877C`, `--line-dark rgba(11,11,11,.14)`, `--line-dark-strong rgba(11,11,11,.28)`, `--line-light rgba(252,249,239,.16)`, `--danger #B3261E`, `--amber-500 #FFA92E`, `--amber-600 #E8901A`, `--amber-ink #8A5200`.

**Redefinir:** `--ink-900: #0B0B0B`, `--ink-800: #161615`, `--ink-700: #242422`, `--muted: #6E6C64`, `--muted-dim: #97948A`.

**Atualizar escalas:** `--fs-display`, `--fs-h1`, `--fs-h2`, `--fs-lg` e os raios `--r-*` para os valores da v2 (§3.2 e §4.4). `--sec-pad` passa a `clamp(5rem, 13vw, 11rem)`. Duração dos reveals encurta (ver item 6).

Depois, **busque `--lilac`, `--mist`, `--white`, `--grad-`, `--glow-` em todo o CSS e JS** e corrija cada ocorrência. Nenhuma pode sobrar.

---

### 2. `css/base.css` — inverter a base

- `body`: `background: var(--paper-100)`, `color: var(--graphite)`.
- `h1`–`h3`: `color: var(--ink-900)`.
- `.noise`: `opacity: .05` com `mix-blend-mode: multiply` (`overlay` não funciona sobre claro).
- `::selection`: fundo `var(--ink-900)`, texto `var(--paper-100)`.
- `:focus-visible`: `outline: 2px solid currentColor; outline-offset: 3px;` — sem cor fixa, para servir nos dois fundos.
- Nova utilitária: `.section--dark { background: var(--ink-900); color: var(--paper-on-dark); }`; dentro dela, títulos em `var(--paper-100)` e `.eyebrow` em `var(--dim-on-dark)`.
- No `<head>`, `theme-color` passa de `#0A0810` para `#FCF9EF`.

---

### 3. Ritmo de inversão — quais seções ficam pretas

Aplique `.section--dark` em **exatamente três** seções (§2.3: nunca duas pretas seguidas, no máximo 1/3 da página):

1. **3.4 Os 4 pilares** (`.pillars`)
2. **3.9 Benefícios** (bloco de tipografia gigante) — inverte em relação à v1
3. **3.13 CTA final**

As demais ficam em creme, alternando `--paper-100` e `--paper-200`.

---

### 4. O acento âmbar — leia a §13 antes de aplicar

**A regra que manda:** `#FFA92E` sobre creme dá ~1.9:1 de contraste. **Reprova como texto.** Sobre creme, âmbar só existe como **preenchimento com texto preto por cima**. Se você precisar de âmbar em texto sobre creme, use `--amber-ink #8A5200`. Dentro de bloco preto, `--amber-500` em texto é permitido e fica ótimo.

**Lista fechada de onde o âmbar aparece.** Fora daqui, nada é âmbar — ícone não é âmbar, borda não é âmbar, eyebrow não é âmbar:

1. **Botão primário sobre creme:** fundo `--amber-500`, texto `--ink-900`, hover `--amber-600`. É o principal motivo do acento existir. (Dentro de bloco preto, o botão primário continua creme com texto preto — âmbar ali competiria com o CTA de card invertido.)
2. **`.mark`** — o marca-texto do título: fundo `--amber-500`, texto `--ink-900`. Uma por título.
3. **Quadrado numerado** da barra de ordem (item 7.3).
4. **Rótulo e CTA do card invertido** de serviços (item 7.5): texto `--amber-500` sobre preto.
5. **Barra de progresso** do processo e do medidor de performance (3.7).

**Dose máxima:** dois elementos âmbar visíveis ao mesmo tempo na viewport (§13.3). Se numa dobra aparecerem botão âmbar e marca-texto âmbar juntos, remova o marca-texto — o botão tem prioridade.

---

### 5. Hero — remover o WebGL, virar tipografia pura

- **Deletar do HTML:** `<canvas id="hero-canvas">`, as duas `<div class="orb">` e `<div class="hero__fade">`.
- **Deletar** `js/hero-webgl.js` e o `import()` dele em `js/main.js`. Remova a dependência do Three.js do projeto inteiro — nenhuma outra seção usa.
- **Deletar do CSS:** `.hero__canvas`, `.orb`, `.hero__orb--a`, `.hero__orb--b`, `.hero__fade`.
- **Deletar** `assets/svg/glow-orb.svg`.
- `<span class="grad">confiar</span>` vira `<span class="mark">confiar</span>`. Remova a classe `.grad` e o gradiente em texto do CSS (proibido na v2, §11) e implemente `.mark` conforme §12.2 — `box-decoration-break: clone` é obrigatório, sem ele o destaque quebra errado em duas linhas no mobile.
- O `<h1>` ganha `text-transform: uppercase` e peso 700.
- A hero mantém `.noise` e ganha mais respiro no topo.

---

### 6. Motion — cortar para dois momentos (§13.4)

Com um acento guiando o olho, o movimento perde a função. O orçamento agora é:

**Manter:**
- Lenis (scroll suave).
- Entrada da hero: máscara de linha no `<h1>` + stagger nos `data-hero`.
- Reveals de seção, **mais discretos**: `y: 16px` (era 24), `--dur-base` (era `--dur-slow`), stagger 60ms (era 80).
- O marquee do portfólio — **única exceção**, porque ali o movimento é a prova do serviço. Velocidade lenta, pausa no hover e no foco.

**Remover:**
- Todos os `data-tilt` do HTML e o código de tilt 3D em `js/animations.js`.
- Os `data-scrub` das `.marquee` e o parallax horizontal ligado ao scroll. O marquee roda só na velocidade base.
- `data-parallax` e `data-parallax-bg` de todas as seções, e o código correspondente. Não sobra parallax na página.
- A cortina de `clipPath` na transição para bloco preto, se tiver sido implementada.
- O especular que segue o mouse (`--mx`/`--my` via `gsap.quickTo`): mantenha **apenas** nos `.pillar`, que são os únicos `.glass` restantes.

Confirme que `prefers-reduced-motion: reduce` continua desligando Lenis e o marquee.

---

### 7. Superfícies e padrões editoriais

**7.1 `.glass` só dentro de bloco preto (§2.5, §5).** `backdrop-filter` sobre creme vira borrão acinzentado sem brilho.
- Crie `.paper` conforme §5.2: fundo `--paper-200`, borda `--line-dark`, hierarquia por linha e não por sombra.
- **Trocar `.glass` por `.paper`** em: `.service`, modal de serviço e de projeto, card de atendimento personalizado (3.11), card do medidor de performance (3.7), `.nav` e `.navmenu`.
- **Manter `.glass`** só em `.pillar`, já que 3.4 virou preta. Ajuste os valores para os da v2 (§5.1): especular e borda passam de branco/lilás para creme.
- Backdrop do modal: `rgba(11,11,11,.55)`.

**7.2 Eyebrow com traço (§12.1).** Reescreva `.eyebrow` para o padrão com risco horizontal de 24px antes do texto. Remova as chaves `{ }` do CSS e do HTML.

**7.3 Pills na hero (§12.3).** `.hero__proof` deixa de ser texto solto e vira três `.pill` outline em mono: "+15 projetos entregues", "Fala direto comigo", "Resposta no mesmo dia".

**7.4 Barra de ordem numerada (§12.4).** Seção **nova**, logo abaixo da hero e antes do portfólio: bloco `.paper` de largura de container, rótulo "SE VOCÊ ESTÁ COMEÇANDO AGORA, A ORDEM É ESTA", e cinco passos em linha, cada um com quadrado âmbar numerado (número preto) + título + subtítulo:

1. **Briefing** — entendo o seu público
2. **Copy** — escrevo antes de desenhar
3. **Design** — layout sob medida
4. **Build** — código próprio e rápido
5. **No ar** — domínio, pixel e treino

Desktop em linha única. Mobile com rolagem horizontal e snap — nunca empilhar em cinco linhas.

**7.5 Divisor de seção (§12.5).** Em **portfólio**, **serviços** e **FAQ**, o `.section__head` passa a usar rótulo em mono + régua horizontal. As demais seções mantêm eyebrow + `<h2>`.

**7.6 Card invertido no grid (§12.6).** No grid de serviços, **"Landing page de conversão"** recebe fundo `--ink-900`, conteúdo em creme, rótulo e CTA em `--amber-500`. **Um só** — dois destroem a hierarquia. Os outros três seguem `.paper`.

**7.7 Anatomia dos cards.** Cards de serviço ganham rótulo em mono no topo (`SERVIÇO 01` a `04`), título em caps peso 700, e o CTA "Ver detalhes →" alinhado na base — todos os cards com a mesma altura.

**7.8 Nota de rodapé (§12.7).** Bloco `.paper` de largura total antes do rodapé, primeira frase em peso 500: "**O domínio e a hospedagem ficam no seu nome.** Eu configuro tudo, mas o acesso é seu desde o primeiro dia — se um dia a gente não trabalhar mais junto, o site continua sendo seu."

---

### 8. Imagem — tratamento monocromático (§8)

- Todas as fotos recebem `filter: grayscale(1) contrast(1.08)`. Foto colorida quebra o sistema.
- **Única exceção:** `.pcard__shot img` e os vídeos de portfólio ficam **coloridos** — a cor ali é do trabalho do cliente, e o card funciona como moldura.
- Ícones seguem `currentColor`, nunca cor fixa, nunca âmbar.

---

### 9. Assets já atualizados nesta pasta

- `assets/svg/logo-dregermkt.svg` agora é monocromático com `currentColor` — inverte sozinho dentro de bloco preto. Se a navbar aplicava filtro ou cor fixa na logo, remova.
- `assets/svg/logo-mark.svg` é preto sólido com traço creme (favicon e mobile).
- `assets/svg/grid-pattern.svg` teve as linhas trocadas de claras para escuras, para uso sobre creme.
- `assets/svg/glow-orb.svg` deve ser **deletado**.

---

### 10. Bug a corrigir de qualquer forma

As pastas `assets/img/portfolio/`, `perfil/`, `prova/` e `servicos/` estão **vazias**, mas o HTML referencia `.webp` nelas — os cards de portfólio estão com imagem quebrada. Enquanto os arquivos não existirem, **todo `<img>` sem arquivo correspondente no disco vira o placeholder `<span class="ph" data-src="...">`**, igual ao que já é feito no projeto 05 e nos thumbs de serviço. Nenhuma imagem quebrada pode ficar na página.

---

### 11. Entrega

1. Altere arquivo por arquivo e, ao final, liste o que mudou em cada um.
2. Busque `lilac`, `grad`, `glow`, `orb`, `three`, `tilt`, `parallax` no projeto e confirme que nada sobrou.
3. Checklist final: paleta v2 aplicada ✓ · âmbar só nos 5 usos da §13.2 ✓ · nenhum texto âmbar sobre creme ✓ · no máximo 2 âmbares por viewport ✓ · nenhum `.glass` sobre creme ✓ · três blocos pretos, sem dois seguidos ✓ · Three.js removido ✓ · motion reduzido a dois momentos + marquee ✓ · `prefers-reduced-motion` funcionando ✓ · nenhuma imagem quebrada ✓ · contraste AA nos dois fundos ✓ · testado a 360px ✓

## FIM DO PROMPT
