# dregermkt — Landing page

Landing page da marca pessoal **@dregermkt** — criação de sites e landing pages + gestão de tráfego pago.
HTML + CSS + JavaScript ES modules. **Sem framework, sem build, sem `npm install`.**

> **Design system v2 — creme e preto, com acento ciano.** O destaque vem de duas coisas:
> a inversão de bloco (três seções pretas no meio de seções creme) e o ciano, que aparece
> em **seis lugares e mais nenhum** (`DESIGN.md` §13.2). Ciano sobre creme é sempre
> preenchimento, nunca texto — 1,4:1 reprova. Sem WebGL, sem Three.js, sem parallax,
> sem `backdrop-filter`. Ver `DESIGN.md` §2, §12 e §13.

---

## 1. Como rodar

O site usa ES modules e um sprite SVG externo, então **não funciona abrindo o `index.html` com duplo clique** (o protocolo `file://` bloqueia os dois). Precisa de um servidor local — qualquer um serve:

```powershell
# opção 1 — Node (não instala nada permanente)
npx http-server -p 8777 -c-1

# opção 2 — Python
python -m http.server 8777

# opção 3 — VS Code
# extensão "Live Server" → botão "Go Live"
```

Depois abra `http://127.0.0.1:8777`.

**Para publicar:** suba a pasta inteira (menos `_raw/` e `scripts/`) em qualquer hospedagem estática — Vercel, Netlify, Cloudflare Pages, hospedagem compartilhada. Não há passo de build.

### Bibliotecas

Vêm de CDN, com versão fixada, e estão declaradas no fim do `index.html`:

| Lib | Versão | Como carrega |
|---|---|---|
| GSAP + ScrollTrigger | 3.12.5 | `<script defer>` (globais `gsap` e `ScrollTrigger`) |
| Lenis | 1.1.18 | `<script defer>` (global `Lenis`) |

Só duas bibliotecas. O Three.js saiu do projeto na v2 — a hero virou tipografia pura.

Se qualquer CDN cair, a página continua legível, navegável e com todos os CTAs funcionando — só perde o movimento.

---

## 2. Estrutura

```
index.html          markup completo, SEO, Open Graph e JSON-LD
css/
  tokens.css        variáveis da marca (espelho do DESIGN.md §10, §13 e §14)
  base.css          reset, tipografia, container, eyebrow, utilitários
  components.css    paper e surface-dark, cards, botões, navbar, modal, FAQ, marquee,
                    passos, medidor, FAB, barra de ordem, nota de rodapé
  sections.css      layout de cada seção
js/
  main.js           boot, menu mobile, âncoras, utilidades compartilhadas
  lenis.js          scroll suave + trava de scroll do modal
  animations.js     reveals, inversão de navbar/FAB, contadores, medidor, acordeões
  marquee.js        as duas fileiras do portfólio
  modals.js         modal de serviço e de projeto (+ todo o conteúdo deles)
assets/             logo, ícones, imagens, vídeos (ver assets/ASSETS.md)
DESIGN.md           design system — fonte da verdade de qualquer valor visual
```

---

## 3. Onde trocar cada texto

| O que | Arquivo | Onde procurar |
|---|---|---|
| Título, lead e CTAs da hero | `index.html` | bloco `<section class="hero">` |
| Nome/nicho dos projetos do portfólio | `index.html` | `.pcard__name` e `.pcard__niche` — **confira os nichos antes de publicar** |
| Textos dos 4 pilares | `index.html` | `<section class="pillars">` |
| Resumo dos cards de serviço | `index.html` | `<section class="services">` — são **3** cards; manutenção virou FAQ |
| **Conteúdo dos modais de serviço** | `js/modals.js` | objeto `SERVICES` no topo |
| **Nome e nicho nos modais de projeto** | `js/modals.js` | objeto `PROJECTS` |
| Os 6 passos do processo | `index.html` | `<section class="process">` |
| Números (`+15`, `R$5.000`, `100%`) | `index.html` | atributos `data-count`, `data-prefix`, `data-suffix` |
| Nota do medidor de performance | `index.html` | `data-count="98"`; o arco lê `0.98` em `js/animations.js` (`initGauge`) |
| Texto do "Sobre" | `index.html` | `<div class="about__text">` |
| Perguntas do FAQ | `index.html` **e** no JSON-LD do `<head>` | mantenha os dois iguais |
| Cidade, Instagram, rodapé | `index.html` | `<footer>` |

### Trocar o número do WhatsApp

O número aparece em três lugares. Troque nos três:

1. `index.html` — todos os `href="https://wa.me/5511993459024?text=..."` (busca e substitui)
2. `index.html` — `"telephone"` e `"sameAs"` no JSON-LD
3. `js/main.js` — a constante `WHATSAPP` (é ela que monta o link dos modais)

Cada CTA leva uma mensagem própria já preenchida, contextual à seção. Ao escrever uma nova, use `encodeURIComponent` (no HTML já vai codificada; em `js/modals.js` o código codifica sozinho — escreva o texto normal).

---

## 4. Onde substituir cada imagem

Onde a imagem ainda não existe, a página desenha um `<span class="ph">` com a proporção certa e o **caminho final no `data-src`** — nenhum serviço externo de placeholder. Basta criar o arquivo naquele caminho e trocar o `.ph` por um `<img>`.

| Falta hoje | Caminho esperado | Onde aparece |
|---|---|---|
| Poster e gravação do projeto 07 (Gabriela Guimarães) | `assets/video/portfolio-07-gabriela-guimaraes.{webm,mp4}` + `-mob` | modal do projeto (hoje mostra só o poster) |

Todas as outras imagens já existem. Os projetos Luciano Moreira e Global Terraplanagem
saíram da página por não terem imagem corrigida; os arquivos antigos continuam em
`assets/img/portfolio/` caso você queira retomá-los.

Já prontos e em uso:

| Arquivo | Onde |
|---|---|
| `assets/img/portfolio/portfolio-0X-*.webp` | posters do marquee (só imagem, por performance) |
| `assets/video/portfolio-0X-*.{webm,mp4}` + `-mob` | vídeo dentro do modal do projeto, desktop e celular lado a lado |
| `assets/img/perfil/dreger-retrato.webp` | seção "Quem faz" — **colorida**, é o rosto da marca (`DESIGN.md` §8) |
| `assets/img/servicos/*.webp` | miniatura do card e imagem única do modal de cada serviço |
| `assets/img/og-image.webp` | Open Graph |
| `assets/svg/*` | logo, monograma, sprite de ícones, grão e grid |

**Regra ao trocar:** todo `<img>` precisa de `width`, `height`, `alt` descritivo em português e `loading="lazy"` (menos na hero). Use `.webp`.

### Ícones

Todos vêm de `assets/svg/icons.svg`:

```html
<svg class="icon" aria-hidden="true"><use href="assets/svg/icons.svg#i-check"/></svg>
```

Disponíveis: `i-responsivo`, `i-design`, `i-velocidade`, `i-copy`, `i-trafego`, `i-agenda`, `i-seta`, `i-mais`, `i-fechar`, `i-check`, `i-whatsapp`, `i-instagram`.

---

## 5. Mexer no visual

Qualquer cor, tamanho de fonte, espaço, raio ou curva de animação sai de `css/tokens.css`, que é o espelho do `DESIGN.md`. **Não invente valor solto no CSS da seção** — se precisar de um token novo, adicione ao `DESIGN.md` (seção 14) e depois ao `tokens.css`.

Os efeitos de movimento e onde ficam:

O orçamento de motion são **dois momentos** (`DESIGN.md` §13.4), mais o marquee e o scroll
suave. Nada de parallax, tilt 3D, shader ou cortina — se algum voltar, precisa justificar
por que merece quebrar a quietude.

| Efeito | Arquivo |
|---|---|
| Scroll suave (Lenis, `lerp .09`) | `js/lenis.js` |
| Entrada da hero (máscara de linha) | `js/animations.js` → `initHeroIntro()` |
| Reveals de seção (`y 16` · `320ms` · stagger `60ms`) | `js/animations.js` → `initReveals()` |
| Marquee do portfólio (a exceção: o movimento é a prova) | `js/marquee.js` → `BASE_DURATION` |
| Navbar e FAB invertendo sobre bloco preto | `js/animations.js` → `initNavbar()` |
| Aresta de hover dos cards | CSS puro, `.card` em `css/components.css` |
| FAB escondido enquanto a hero está na tela | `js/main.js` → `initFab()` |

### O acento ciano

Ciano é **preenchimento**, nunca texto sobre creme — `#5FE0F0` sobre creme dá 1,4:1 e
reprova (`DESIGN.md` §13.1). Para texto ciano sobre creme, use `--cyan-ink`. Dentro de
bloco preto, `--cyan-500` em texto é permitido (~11:1). Lista fechada:

| # | Onde | Como |
|---|---|---|
| 1 | Botão primário sobre creme | fundo ciano, texto `--ink-900` |
| 1b | Botão do CTA final (bloco preto) | fundo ciano — é o ponto mais brilhante da página |
| 2 | `.mark` do título | traço de marca-texto cobrindo a base da linha, texto preto por cima |
| 3 | Aresta de hover do card escuro | `.card--cyan` |
| 4 | Quadrado numerado da barra de ordem | fundo ciano, número preto |
| 5 | Rótulo e CTA do card de serviço invertido | texto ciano sobre preto |
| 6 | Barra de progresso do processo e arco do medidor | preenchimento/traço ciano |

**Dose:** no máximo dois *preenchimentos* ciano por viewport (§13.3). O traço do
marca-texto e a aresta de hover não contam — não competem por saliência.

---

## 6. Acessibilidade e performance — o que não pode quebrar

- Um único `<h1>` (na hero). Nenhuma seção sem `aria-labelledby`.
- Foco visível em tudo que é clicável; alvo de toque mínimo de 44px.
- Modal com `role="dialog"`, `aria-modal`, foco preso, ESC e backdrop fechando, foco voltando ao card de origem.
- Acordeões com `<button aria-expanded>` + `aria-controls`.
- Botão primário: preto com texto creme sobre fundo claro, e o inverso dentro do bloco preto.
- Nada de `--muted-dim` em texto sobre creme: reprova AA (ver `DESIGN.md` §13.4).
- Só `transform` e `opacity` são animados em scroll.
- **Três blocos pretos, nunca dois seguidos:** pilares, benefícios e CTA final (`DESIGN.md` §2.3).
- **Ciano nunca em texto ou ícone sobre creme** — só preenchimento ou filete (`DESIGN.md` §13.1).
- **Não existe `.glass` nem `backdrop-filter` no projeto.** Sobre creme use `.paper`; dentro do bloco preto, `.surface-dark`.
- Nenhum estado de UI depende do fim de uma animação (ver `DESIGN.md` §13.7).
- Com `prefers-reduced-motion: reduce`: sem Lenis, sem marquee, sem máscara de linha,
  contadores e medidor já no valor final.

---

## 7. Antes de publicar

- [ ] Trocar o número do WhatsApp nos três lugares da seção 3, se mudar.
- [ ] Atualizar `DESIGN.md` §5.3, §9 e §12.8 (ainda descrevem a hero em WebGL e o
      orçamento de motion antigo), §3.3 (eyebrow com chaves) e §7 (parallax de 12% e a
      cortina, que saíram). Ver `DESIGN.md` §14.2, §14.3 e §14.9.
- [ ] Conferir o **nicho de cada projeto** do portfólio e ajustar no `index.html` e no `PROJECTS` de `js/modals.js`.
- [ ] Criar as imagens de `assets/img/servicos/` e o poster do projeto 05, e trocar os `.ph` por `<img>`.
- [ ] Trocar `https://dregermkt.com.br/` pelo domínio real no `canonical`, no Open Graph e no JSON-LD.
- [ ] Pedir autorização de uso dos prints de cliente e borrar dados sensíveis.
- [ ] Rodar o Lighthouse mobile: Performance ≥ 90, Acessibilidade ≥ 95.
- [ ] Testar com `prefers-reduced-motion` ligado no sistema.
- [ ] Testar em celular real, não só no emulador.

---

## 8. Outros arquivos da pasta

| Arquivo | O que é |
|---|---|
| `DESIGN.md` | Design system. Fonte da verdade de cor, tipografia, grid, superfícies, movimento e acessibilidade. |
| `PROMPT.md` | Briefing original da página (seções, copy e especificação de cada efeito). |
| `DRIVE-MAP.md` | Curadoria da pasta do Drive: o que serve, para onde vai, o que falta. |
| `assets/ASSETS.md` | Inventário dos assets, incluindo a regra de vídeo no portfólio. |
| `scripts/preparar-assets.ps1` | Converte, redimensiona e comprime o que está em `_raw/`. |
| `_raw/` | Arquivos crus baixados do Drive. Não sobe para produção. |
