# ALTERACOES-02.md — ciano, correções e ajuste de copy

> Cole no Claude Code o trecho entre "INÍCIO DO PROMPT" e "FIM DO PROMPT", com a pasta `dregermkt` aberta.
> São 18 itens. Faça na ordem: cor e assets primeiro, bugs depois, copy por último.

---

## INÍCIO DO PROMPT

A landing page já está migrada para o design system v2 (creme e preto, acento âmbar). Agora precisa de uma rodada de correções, troca de acento e ajuste de copy.

**Leia antes de começar:** `DESIGN.md` inteiro. A §13 vai ser reescrita por você no item 1.
**Use as skills disponíveis:** `webapp-testing` (Playwright) para os itens 15 e 17 — abra a página, teste de verdade, tire screenshot e corrija com base no que viu, não no que você imagina. `humanizer` para o item 18.
**Não reconstrua nada do zero.** Cada item abaixo é uma alteração pontual.

---

## PARTE 1 — COR E ASSETS

### 1. Trocar o acento de âmbar para ciano

Substitua em `css/tokens.css`:
```css
--cyan-500:#5FE0F0;   /* o acento. Preenchimento sobre creme, texto sobre preto */
--cyan-600:#3FC9DB;   /* hover e pressed */
--cyan-ink:#0B6C7A;   /* ciano escurecido — a ÚNICA forma de ciano em texto sobre creme */
```
Remova `--amber-500`, `--amber-600`, `--amber-ink` e todas as suas ocorrências no CSS e no JS.

**A regra de contraste continua valendo, e é ainda mais severa com ciano:** `#5FE0F0` sobre creme dá ~1.4:1. Reprova qualquer texto. Sobre creme, ciano só existe como **preenchimento com texto `--ink-900` por cima**, ou como borda/filete. Para texto ciano sobre creme, use `--cyan-ink`. Dentro de bloco preto, `--cyan-500` em texto é permitido (~11:1) e fica ótimo.

Atualize a §13 do `DESIGN.md` inteira para refletir o ciano, mantendo a estrutura da seção (tokens, regra de contraste, lista fechada de usos, dose máxima).

### 2. Marca-texto de papel em vez de bloco sólido

Hoje `.mark` é um bloco preto com texto creme. Passa a ser um **traço de marca-texto**, como caneta em papel: a cor cobre só a parte de baixo da linha, o texto continua preto por cima, e a borda é levemente irregular.

```css
.mark{
  background-image: linear-gradient(var(--cyan-500), var(--cyan-500));
  background-repeat: no-repeat;
  background-size: 100% .62em;
  background-position: 0 88%;
  color: var(--ink-900);
  padding: 0 .1em;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
```
Dentro de bloco preto, `.mark` mantém o mesmo traço ciano mas o texto vira `--paper-100` — **valide o contraste**: se o texto claro ficar por cima da faixa ciano, troque para `--ink-900` naquele contexto.
`box-decoration-break: clone` é obrigatório, sem ele o traço quebra errado em duas linhas no mobile.

### 3. Destaque de aresta nos cards (lateral e base)

Substitui a mudança de cor no hover, que está bugada no card preto. É uma sombra dura deslocada, sem blur, na aresta direita e inferior:

```css
.card{ box-shadow: 0 0 0 rgba(0,0,0,0); transition: box-shadow var(--dur-base) var(--ease-out), transform var(--dur-base) var(--ease-out); }
.card:hover, .card:focus-within{ transform: translate(-3px,-3px); box-shadow: 6px 6px 0 var(--edge); }
```
- Card claro (`.paper`): `--edge: var(--ink-900)`.
- Card escuro (o card invertido de serviço): `--edge: var(--cyan-500)`.
- **O card não muda de cor de fundo no hover.** Só ganha a aresta e o deslocamento. Isso resolve o bug atual do card preto.

Aplique em: cards de serviço, cards de projeto do portfólio, cards de pilar, e o card "Você fala comigo, não com um robô" (item 9).

### 4. Header — só o wordmark, maior

Remova o `<img>` do símbolo/monograma da navbar. Fica apenas o texto "dreger mkt", com "dreger" em DM Sans 700 e "mkt" em DM Mono com opacidade 60%. Aumente para ~22px no desktop e ~19px no mobile. Continua sendo um link para o topo com `aria-label`.

### 5. Header — o botão está ocupando 100% da altura

No estado encolhido (após 80px de scroll), o CTA está esticando até as bordas do header. Corrija: o botão tem `align-self: center` e `height: auto` (nunca `stretch`), com no mínimo 8px de folga acima e abaixo dentro do header. Quando o header encolhe de 64px para 56px, é o `padding` do header que diminui — o botão mantém seu próprio padding interno e só reduz levemente a fonte. Teste rolando a página.

### 6. Pilares — remover o liquid glass

A seção "O que você recebe" ainda usa `.glass`. Troque para o padrão visual do resto do site: fundo `--ink-800` sólido, borda `1px solid var(--line-light)`, e o destaque de aresta do item 3 com `--edge: var(--cyan-500)` no hover. Remova o `backdrop-filter`, o especular de mouse (`--mx`/`--my`) e o `gsap.quickTo` correspondente em `js/animations.js`. Depois disso, **não sobra nenhum `.glass` no projeto** — apague a classe do CSS.

### 7. Modais com altura gigante

Abra cada modal (os 3 de serviço e os de projeto), role até o fim e tire screenshot antes e depois. O container está crescendo sem limite. Corrija:
- `.modal__panel`: `max-height: min(88vh, 900px)`, `display: flex; flex-direction: column`.
- O corpo do modal rola internamente (`overflow-y: auto`), o cabeçalho e o CTA ficam fixos.
- As imagens da galeria: `aspect-ratio` fixo e `object-fit: cover`, nunca altura livre.
- Placeholders (`.ph`) precisam de `aspect-ratio`, senão colapsam ou esticam.
- No mobile, o modal ocupa `100dvh` com padding seguro e a galeria vira scroll horizontal com snap.

### 8. Foto do Dreger — colorida, não P&B

Converta o original e use colorido:
```
ffmpeg -y -i "_raw/Danilo Dreger - Fundo cinza.JPEG" -vf "crop='min(iw,ih*3/4)':'min(ih,iw*4/3)',scale=1200:1600:flags=lanczos,eq=contrast=1.04:saturation=1.03" -q:v 82 assets/img/perfil/dreger-retrato.webp
```
Remova o `filter: grayscale(1)` que está aplicado nessa foto. Atualize a §8 do `DESIGN.md`: o retrato do Dreger passa a ser a exceção colorida junto com os mockups de portfólio — é o rosto da marca e precisa parecer pessoa real.

### 9. Card "Você fala comigo, não com um robô"

Aplique o destaque de aresta do item 3 com `--edge: var(--cyan-500)` no hover, e mantenha o CTA como botão primário.

### 10. Seção "Bora começar" — acento no botão, não na palavra

Remova o `.mark` de "duas". O botão primário dessa seção passa a ser `--cyan-500` com texto `--ink-900` (é bloco preto, então o botão ciano tem contraste de sobra e vira o ponto mais brilhante da página — que é exatamente o que o CTA final deve ser). Confirme que nenhum outro elemento ciano aparece na mesma viewport.

### 11. Card fora de posição abaixo de "Bora começar"

É a nota de rodapé ("O domínio e a hospedagem ficam no seu nome"). Ela está atravessando a fronteira entre o bloco preto e o creme. Coloque-a dentro da seção creme seguinte, com a largura do container e a mesma margem vertical das outras seções — não sobreposta, não deslocada.

### 12. Imagens do portfólio

Estão em `Imagens_corrigidas/`. Converta com:
```
ffmpeg -y -i "Imagens_corrigidas/NOME.png" -vf "scale=1600:-2:flags=lanczos" -q:v 82 assets/img/portfolio/ARQUIVO.webp
```
Mapeamento (mantêm-se **coloridas**, sem grayscale):

| Origem | Destino | Projeto |
|---|---|---|
| institutobarbato.png | portfolio-01-instituto-barbato.webp | Instituto Barbato |
| metodoimpacto.png | portfolio-02-metodo-impacto.webp | Método Impacto |
| grupoxadrez.png | portfolio-03-grupo-xadrez.webp | Grupo Xadrez |
| deivide_bartholomeu.png | portfolio-04-deivide-bartholomeu.webp | Deivide Bartholomeu |
| barbatobio.png | portfolio-05-barbato-bio.webp | Barbato Bio |
| esteticazezinho.png | portfolio-06-estetica-zezinho.webp | Estética Zezinho |
| gabrielaguimaraesmakeup.png | portfolio-07-gabriela-guimaraes.webp | Gabriela Guimarães Makeup |
| diamantenails.png | portfolio-08-diamante-nails.webp | Diamante Nails |

**Remova o projeto Tadeu Diamante** da página (card, modal e vídeo) e coloque **Gabriela Guimarães Makeup** no lugar dele.
**Os projetos Luciano Moreira e Global Terraplanagem não têm imagem** nessa pasta — remova-os do HTML ou mantenha como placeholder `.ph`; não deixe imagem quebrada.
Os vídeos em `assets/video/` continuam nos modais dos projetos que os têm.

### 13. Imagens de serviço

Estão em `assets/img/servicos/` como `.png`. Converta cada uma para `.webp` (mesmo comando do item 12, largura 1200) e aponte o HTML para os `.webp`. Apague os `.png` depois de converter.

| Origem | Serviço |
|---|---|
| landing.png | Landing page de conversão |
| siteinstitucional.png | Site institucional |
| trafegopago.png | Tráfego pago |
| manutencao.png | (ver item 17 — o card sai) |

**Existe só uma imagem por serviço**, mas os modais foram feitos para galeria de 2 a 3. Ajuste os modais para exibirem bem uma imagem só (imagem única em largura total, sem grid de galeria vazio), em vez de deixar slots vazios.

---

## PARTE 2 — BUGS E RESPONSIVIDADE

### 14. Menu mobile quebrado

O menu não mostra todos os itens e o botão de fechar não aparece. Corrija:
- O painel usa `height: 100dvh` (não `100vh`, que quebra com a barra do navegador no iOS) e `overflow-y: auto`.
- O botão de fechar fica em `position: sticky; top: 0` dentro do painel, ou fixo no canto superior direito com `z-index` acima da lista, com área de toque de 44×44px e `aria-label="Fechar menu"`.
- A lista de âncoras precisa caber com todos os itens: Serviços, Processo, Portfólio, Sobre, FAQ, mais o CTA. Reduza o tamanho da fonte e o espaçamento se necessário.
- O botão flutuante de WhatsApp deve ficar **escondido** enquanto o menu está aberto — hoje ele sobrepõe o menu.
- Foco preso dentro do menu, ESC fecha, foco volta para o botão que abriu.

### 15. Auditoria mobile completa

Use a skill `webapp-testing`. Abra a página em **360×800**, **390×844** e **414×896**. Percorra a página inteira, abra cada modal, abra o menu, e tire screenshot de cada seção. Corrija tudo que encontrar. Verifique especificamente:
- overflow horizontal (nenhuma seção pode gerar barra de rolagem lateral);
- textos em `--fs-display` estourando a largura;
- a barra de ordem numerada rolando horizontalmente com snap, não empilhada em cinco linhas;
- os divisores de seção não cortando o rótulo;
- alvos de toque com no mínimo 44×44px;
- o marquee do portfólio não causando overflow;
- o botão de WhatsApp não cobrindo CTA ou conteúdo;
- `100dvh` no lugar de `100vh` em toda a folha de estilo.

Ao final, liste cada bug encontrado e como foi corrigido.

---

## PARTE 3 — ESCOPO E COPY

### 16. Encurtar a seção "Sobre"

Está longa demais, principalmente no mobile. Reduza para **no máximo três parágrafos curtos** (juntos, menos de 90 palavras). O que precisa sobrar: quem eu sou, que trabalho sozinho e atendo poucos clientes por vez de propósito, e que faço copy, design e código do zero. Corte a narrativa de trajetória, o "sempre sonhei", a história de vida e a explicação de como cheguei aqui. Essa seção existe para gerar confiança, não para contar biografia.

### 17. Ajuste de escopo dos serviços

**Remova o card "Manutenção e otimização"** do grid. O grid passa a ter **três** cards: Landing page de conversão (o card invertido), Site institucional, Tráfego pago. Manutenção vira uma pergunta no FAQ ("E depois que o site entra no ar?") e uma linha nos modais dos outros serviços.

**Tráfego pago sai da promessa principal.** A página é vendida por criação de site; o tráfego é o serviço complementar. Concretamente:
- O eyebrow da hero deixa de ser "SITES E TRÁFEGO PAGO" e passa a falar só de site.
- O `<title>` e a meta description falam de criação de site e landing page.
- O card de tráfego pago continua no grid e o FAQ mantém a pergunta sobre anúncio.
- Nenhuma outra seção promete tráfego.

### 18. Copy — público e humanização

**O público mudou.** Não é "profissionais de saúde e bem-estar". É **profissional liberal e negócio de serviço em geral**: advogado, clínica, contador, arquiteto, prestador de serviço local. Revise a copy inteira com isso em mente, **sem nichar demais** — a página não deve listar profissões a ponto de excluir quem não está na lista. Prefira formulações como "quem vende serviço", "profissional que atende cliente", "negócio que depende de agendamento ou orçamento".

**Método.** Estruture a página em AIDA, respeitando a ordem de seções que já existe:
- *Atenção*: hero — a dor de perder cliente antes do primeiro contato.
- *Interesse*: pilares e portfólio — o que muda quando a página é bem feita.
- *Desejo*: prova social, números, benefícios, sobre.
- *Ação*: serviços, atendimento personalizado, FAQ, CTA final.
Cada seção precisa responder "e daí?" para o leitor. Se uma seção não avança o funil, ela está decorativa.

**Humanização.** Aplique a skill `humanizer` em toda a copy nova e revisada. As regras da §1.3 do `DESIGN.md` continuam valendo: primeira pessoa do singular, frase curta, verbo forte, zero adjetivo empilhado. Proibido: "solução inovadora", "transformar sua presença digital", "alavancar", "revolucionar", "no mundo digital de hoje", "eleve o seu negócio". Nada de rule of three decorativo, nada de "não é X, é Y" repetido, nada de em-dash como muleta.

**Critério de decisão:** analise a copy atual seção por seção. Se já estiver condizente com esse público e soar humana, **mantenha** — não reescreva por reescrever. Ajuste só o que estiver genérico, nichado demais em saúde, ou com cara de texto de IA. Ao final, liste quais blocos você manteve e quais reescreveu, com o motivo.

---

## ENTREGA

1. Faça na ordem: Parte 1, Parte 2, Parte 3.
2. Liste o que mudou em cada arquivo.
3. Busque `amber`, `glass`, `backdrop-filter`, `grayscale`, `tadeu` no projeto e confirme que nada indevido sobrou.
4. Checklist final: ciano aplicado com a regra de contraste ✓ · nenhum texto ciano sobre creme ✓ · nenhum `.glass` no projeto ✓ · destaque de aresta funcionando nos dois tipos de card ✓ · header com wordmark e botão alinhado ✓ · modais com altura contida e scroll interno ✓ · foto colorida ✓ · 8 projetos no portfólio, sem Tadeu, com Gabriela ✓ · imagens de serviço em webp ✓ · menu mobile completo com fechar visível ✓ · sem overflow horizontal em 360px ✓ · grid de serviços com 3 cards ✓ · seção Sobre com menos de 90 palavras ✓ · copy revisada em AIDA e humanizada ✓

## FIM DO PROMPT
