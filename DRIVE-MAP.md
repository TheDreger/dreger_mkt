# DRIVE-MAP.md — o que veio do Drive e para onde vai

Fonte: `My Drive › Arquivos - Mentoria`
Varri a pasta inteira (incluindo subpastas). Abaixo está a curadoria: **o que serve para a landing page**, para onde vai e que tratamento precisa.

> **Por que você precisa baixar na mão:** as ferramentas que eu tenho leem o Drive e escrevem texto no seu computador, mas não transferem arquivo binário do Drive direto para o disco. Então o fluxo é: você baixa a lista abaixo para `_raw/`, roda `scripts/preparar-assets.ps1`, e o script faz todo o corte, redimensionamento, conversão e tratamento de cor automaticamente.
> Atalho: no Drive, selecione os arquivos marcados **[USAR]** e baixe — o Drive gera um .zip. Extraia dentro de `_raw/` mantendo os nomes originais.

---

## 1. Portfólio — gravações de tela dos sites  ⭐ o achado mais valioso da pasta

`Arquivos - Mentoria › Resultados - Sites › Portfólio - Vídeos`
São 11 projetos, cada um com versão **desktop** e **mobile**, em `.webm`, com o scroll da página inteira.
Isso é melhor que mockup estático: o portfólio da landing vai rodar esses vídeos em loop dentro dos cards, e o frame extraído vira o poster/capa.

| Arquivo no Drive | [USAR] | Vira |
|---|---|---|
| Site - Instituto Barbato.webm | ✅ | `assets/video/portfolio-01-instituto-barbato.mp4` + `.webm` + poster |
| Site mobile - Instituto Barbato.webm | ✅ | `assets/video/portfolio-01-mobile.mp4` |
| Site - Método Impacto.webm | ✅ | `portfolio-02-metodo-impacto` |
| Site mobile - Método Impacto.webm | ✅ | `portfolio-02-mobile` |
| Site - Grupo Xadrez.webm | ✅ | `portfolio-03-grupo-xadrez` |
| Site mobile - Grupo Xadrez.webm | ✅ | `portfolio-03-mobile` |
| Site - Deivide Bartholomeu.webm | ✅ | `portfolio-04-deivide-bartholomeu` |
| Site mobile - Deivide Bartholomeu.webm | ✅ | `portfolio-04-mobile` |
| Site - Barbato Bio (só mobile existe) | ✅ | `portfolio-05-barbato-bio` |
| Site - Estética Zezinho.webm | ✅ | `portfolio-06-estetica-zezinho` |
| Site - Tadeu Diamante.webm | ✅ | `portfolio-07-tadeu-diamante` |
| Site - Diamante Nails.webm | ✅ | `portfolio-08-diamante-nails` |
| Site - Luciano Moreira.webm | ✅ | `portfolio-09-luciano-moreira` |
| Site - Global Terraplanagem.webm | ✅ | `portfolio-10-global-terraplanagem` |
| Site - JumpScale.webm | ⚠️ | Tecnicamente é seu trabalho, mas é a marca que você deixou. Use só se fizer sentido comercialmente — se usar, credite como projeto próprio, não como cliente. |

**Tratamento aplicado pelo script:** extrai o frame do segundo 1.5 como poster `.webp` (1600px), gera `.mp4` (H.264, CRF 30, sem áudio, ≤8s, loop-friendly) e `.webm` (VP9) com largura 1280 para desktop e 720 para mobile. Arquivos de 30–90 MB viram 1–3 MB.

---

## 2. Prova social — imagens

`Arquivos - Mentoria › Prova Social - Sites`

| Arquivo | [USAR] | Vira |
|---|---|---|
| Prova Social - Instituto Barbato.jpeg | ✅ | `assets/img/prova/prova-01-instituto-barbato.webp` |
| Prova social - Instituto Barbato 2.jpeg | ✅ | `assets/img/prova/prova-02-instituto-barbato.webp` |
| Prova Social - Barbato Bio.jpeg | ✅ | `assets/img/prova/prova-03-barbato-bio.webp` |
| Prova Social - Grupo Xadrez.png | ✅ | `assets/img/prova/prova-04-grupo-xadrez.webp` |

⚠️ **Antes de publicar:** confira se aparece telefone, e-mail, sobrenome completo ou faturamento de cliente nesses prints. Se aparecer, borre — e peça autorização por escrito para usar o depoimento no site. O script não faz isso por você.

---

## 3. Prova social — áudio e vídeo

| Arquivo | [USAR] | Observação |
|---|---|---|
| MELHOR-PROVA-SOCIAL.mp3 | ✅ | Vira player de depoimento na seção de prova social. Script converte para `.m4a` + `.ogg` e gera a forma de onda em SVG. |
| Prova-Social-Deivide.mp3 | ✅ | Idem. |
| Destaques - Instagram › Depoimentos › slide1..slide6.mp4 | ⚠️ | São slides prontos para Stories (9:16, com moldura de destaque). Servem para o Instagram, **não** para a landing — o formato e o layout brigam com a página. Deixei fora. |
| Destaques - Instagram › Sites › Slide*.mp4 e Sites-Completo.mp4 | ⚠️ | Mesmo caso. `Sites-Completo.mp4` (129 MB) é o carrossel de destaque do perfil. Fora da landing. |

---

## 4. Fotos suas

`Arquivos - Mentoria › Fotos`

| Arquivo | [USAR] | Vira |
|---|---|---|
| Danilo Dreger - Fundo cinza.JPEG | ✅ | `assets/img/perfil/dreger-retrato.webp` — **é a foto da seção "Quem faz"**. Fundo neutro casa com o tratamento P&B + tint lilás do DESIGN.md. |
| Danilo Dreger- Fundo branco.jpeg | ✅ | `assets/img/perfil/dreger-alternativa.webp` — reserva, e serve para o `og:image`. |
| Lifestyle 1 a 7.jpeg | ✅ (3 delas) | O script processa as 7 em `assets/img/perfil/lifestyle-0X.webp`; escolha **uma horizontal** para virar `dreger-trabalhando.webp` (camada 3 do parallax da hero) e duas para os modais de serviço. |

---

## 5. Documentos — não são asset, são matéria-prima de copy

Não entram na pasta como arquivo, mas valem uma leitura antes de você fechar os textos da landing:

| Arquivo | Serve para |
|---|---|
| História e Trajetória (Doc) | Reescrever a seção "Quem faz" com a sua história real, no lugar do texto genérico que deixei no PROMPT.md |
| Portfólio (Doc) | Puxar nome, nicho e resultado de cada projeto — é o que falta para preencher `{{RESULTADO_1}}` |
| ICP - Danilo Dreger.xlsx | Ajustar a copy da hero e dos pilares para a dor real do público |
| Listagem de concorrentes.docx | Conferir se o posicionamento da landing se diferencia de fato |
| DANILO DREGER - PESQUISA PUBLICO / Checklist Produto (.docx) | Mesma coisa: linguagem do cliente, objeções, escopo do serviço |

---

## 6. O que **não** existe no Drive e a landing precisa

| Falta | Onde entra | Como resolver |
|---|---|---|
| **Número do WhatsApp** | todos os CTAs | você preenche `{{WHATSAPP}}` |
| **Números de resultado** (`{{RESULTADO_1}}`, `{{QTD_PROJETOS}}`, `{{ANOS}}`) | seção de autoridade | tirar do Doc "Portfólio"; se não tiver número, troque a seção por prova qualitativa |
| **Nicho + 1 linha de resultado por projeto** | cards do portfólio | você escreve — 11 linhas curtas |
| **Autorização de uso de depoimento** | prova social | mensagem no WhatsApp para cada cliente citado |
| **Prints do Meta Ads** | modal de Tráfego pago | exportar do Gerenciador com os valores borrados |
| **Foto horizontal "trabalhando"** | camada de parallax da hero | pode sair de uma Lifestyle; se nenhuma for horizontal, a camada fica só com o orbe |
| **Favicon / OG image** | `<head>` | o script gera a partir de `logo-mark.svg` e da foto de fundo branco |
| **Logo definitivo** | navbar e footer | o que está em `assets/svg/` é uma proposta minha a partir dos seus tokens de marca. Se você já tem logo fechado, substitua. |
