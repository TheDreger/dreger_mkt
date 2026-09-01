# ASSETS — @dregermkt

Inventário real dos assets da landing page, já cruzado com o que existe no seu Google Drive.
Curadoria e destino de cada arquivo do Drive: ver `DRIVE-MAP.md`.
Processamento automático: `scripts/preparar-assets.ps1`.

---

## 1. Marca — **pronto**

| Arquivo | Onde é usado |
|---|---|
| `svg/logo-dregermkt.svg` | Navbar (desktop), footer |
| `svg/logo-mark.svg` | Navbar mobile, favicon, badge do modal |
| `svg/icons.svg` | Sprite de ícones — pilares, processo, FAQ, botões, redes |
| `svg/noise.svg` | Grão sobre a hero e seções `--ink-800` (opacity .04, `mix-blend-mode: overlay`) |
| `svg/grid-pattern.svg` | Fundo de "Como funciona" e do CTA final (opacity .5) |
| `svg/glow-orb.svg` | Orbe lilás — 2× na hero, 1× atrás do retrato, 1× no CTA final |

---

## 2. Portfólio — **vídeo, não mockup** (vem do Drive)

Você tem gravação de scroll da página inteira de 10 projetos, em desktop e mobile.
**Isso muda a seção 3.3 do `PROMPT.md`:** em vez de cards com imagem estática, cada card do portfólio é um `<video>` mudo, `loop`, `playsinline`, `preload="none"`, com `poster` no `.webp` extraído. O vídeo só dá play quando o card entra na viewport (`IntersectionObserver`) e pausa quando sai. Com `prefers-reduced-motion`, o vídeo não roda — fica só o poster.

```
assets/video/portfolio-01-instituto-barbato.mp4      (desktop, 1280px, ≤8s, sem áudio)
assets/video/portfolio-01-instituto-barbato.webm     (mesmo, VP9)
assets/video/portfolio-01-instituto-barbato-mob.mp4  (mobile, 720px)
assets/img/portfolio/portfolio-01-instituto-barbato.webp  (poster)
```
…e o mesmo padrão para `02-metodo-impacto`, `03-grupo-xadrez`, `04-deivide-bartholomeu`,
`05-barbato-bio`, `06-estetica-zezinho`, `07-tadeu-diamante`, `08-diamante-nails`,
`09-luciano-moreira`, `10-global-terraplanagem`.

No marquee do portfólio, use **só o poster** (imagem) por performance. O vídeo entra dentro do **modal do projeto**, junto com o par mobile lado a lado.

---

## 3. Perfil (vem do Drive)

| Arquivo gerado | Uso |
|---|---|
| `img/perfil/dreger-retrato.webp` | Seção "Quem faz". 1200×1600, P&B com tint lilás já aplicado pelo script. |
| `img/perfil/dreger-alternativa.webp` | Reserva / uso solto |
| `img/perfil/lifestyle-01..07.webp` | Escolha uma horizontal para virar a camada 3 do parallax da hero (renomeie para `dreger-trabalhando.webp`) e duas para os modais de serviço |
| `img/og-image.webp` | Open Graph, 1200×630 |

---

## 4. Prova social (vem do Drive)

| Arquivo gerado | Uso |
|---|---|
| `img/prova/prova-01-instituto-barbato.webp` | Card de depoimento |
| `img/prova/prova-02-instituto-barbato.webp` | Card de depoimento |
| `img/prova/prova-03-barbato-bio.webp` | Card de depoimento |
| `img/prova/prova-04-grupo-xadrez.webp` | Card de depoimento |
| `video/depoimento-01.m4a` + `.ogg` | Player de áudio na seção de prova social — `<audio>` com controle customizado em `.glass`, forma de onda estática em SVG |
| `video/depoimento-02.m4a` + `.ogg` | Idem |

⚠️ Confira dados de cliente nos prints antes de publicar, e peça autorização de uso.

---

## 5. Ainda falta — **você precisa fornecer**

| Falta | Onde entra |
|---|---|
| Número do WhatsApp (`{{WHATSAPP}}`) | todos os CTAs |
| Nicho + 1 linha de resultado por projeto | cards e modais do portfólio |
| `{{QTD_PROJETOS}}`, `{{ANOS}}`, `{{RESULTADO_1}}` | seção de números |
| Prints do Meta Ads (valores borrados) | modal de Tráfego pago |
| Logo definitivo, se já existir um fechado | navbar e footer (o atual é proposta minha) |

Até serem preenchidos, o build usa `<div class="ph">` com a proporção certa e o caminho final em `data-src` — nunca serviço externo de placeholder.

---

## 6. Fontes
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
```

## 7. Bibliotecas
GSAP 3 + ScrollTrigger · Lenis 1.x · Three.js r160+

## 8. Referência
As imagens do site de referência (fysilabdigital.com.br) não foram baixadas e não devem ser usadas — material de terceiros. A referência entra só como estrutura e ritmo de diagramação.
