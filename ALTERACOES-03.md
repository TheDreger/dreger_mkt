# ALTERACOES-03.md — refinamento visual, correção de bugs e passada de copy

> Cole no Claude Code o trecho entre "INÍCIO DO PROMPT" e "FIM DO PROMPT", com a pasta `dregermkt` aberta.
> Ordem: Parte 1 (correções), Parte 2 (interação), Parte 3 (copy), Parte 4 (teste).

---

## INÍCIO DO PROMPT

A landing page está funcionando com o design system v2 (creme, preto, acento ciano). Esta é uma rodada de refinamento: alinhamento, bugs, interação e uma passada de copy.

**Leia antes de começar:** `DESIGN.md` e `COPY-BRIEF.md`.
**Regra de precedência:** onde o `COPY-BRIEF.md` conflitar com os itens numerados abaixo, **os itens numerados vencem**. As divergências já conhecidas estão listadas no fim do `COPY-BRIEF.md`.
**Use a skill `webapp-testing`** (Playwright) na Parte 4 — abra a página, teste de verdade, tire screenshot. Não conclua nada por inspeção de código.
**Não reconstrua nada do zero.** Cada item é uma alteração pontual.

---

## PARTE 1 — ALINHAMENTO E BUGS

### 1. Header desalinhado
O wordmark "dreger mkt" está fora do eixo vertical em relação às âncoras e ao CTA. Corrija:
- O container do header usa `display: flex; align-items: center;` e as três áreas (logo, âncoras, CTA) são irmãs diretas.
- O wordmark: `display: inline-flex; align-items: baseline; line-height: 1;`. "dreger" e "mkt" têm famílias diferentes (DM Sans e DM Mono) e métricas diferentes — force a mesma baseline e ajuste o `mkt` com `position: relative` de 1 a 2px se precisar.
- Remova qualquer `margin` ou `padding` assimétrico herdado do `<a>`.
- Confira nos dois estados: header normal (64px) e encolhido (56px).

### 2. Carrossel de projetos — trocar o destaque de aresta pelo salto
Nos cards do marquee de portfólio, **remova** o `box-shadow: 6px 6px 0` de aresta. No lugar:
```css
.pcard{ transition: transform var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out); will-change: transform; }
.pcard:hover, .pcard:focus-within{
  transform: translateY(-10px) scale(1.025);
  box-shadow: 0 28px 48px -20px rgba(11,11,11,.35);
  z-index: 2;
}
```
O card precisa poder "sair" do container: garanta que o wrapper do marquee não tenha `overflow: hidden` no eixo vertical (use `overflow-x: clip; overflow-y: visible;` ou padding vertical suficiente). Pausa do marquee no hover continua.

### 3. Scroll travado nos modais de serviço
Não é possível rolar o conteúdo, nem no desktop nem no mobile. Causa provável: o `lenis.stop()` e/ou o `overflow: hidden` no `<body>` estão bloqueando o scroll do painel, e o painel não tem container próprio de rolagem. Corrija:
- `.modal__panel`: `display: flex; flex-direction: column; max-height: min(88vh, 900px);` no desktop e `100dvh` no mobile.
- O corpo do modal é o único elemento com `overflow-y: auto;` mais `overscroll-behavior: contain;` e `-webkit-overflow-scrolling: touch;`.
- Cabeçalho (título + botão fechar) e rodapé (CTA) ficam fixos fora da área rolável.
- Se o Lenis estiver capturando o evento, marque o container rolável com `data-lenis-prevent` para que ele ignore aquele elemento.
- No mobile, `touch-action: pan-y` no container rolável.
**Teste rolando com roda do mouse, com trackpad e com toque no emulador.**

### 4. Estratégia de imagem nos modais de serviço
Passa a ser **uma imagem só**, no topo do modal, como banner: `aspect-ratio: 16/9`, `object-fit: cover`, largura total do painel, cantos superiores arredondados. Remova o grid de galeria e os slots vazios — é ele que está inflando a altura.
A ordem do conteúdo do modal passa a ser: **banner → título → uma linha de resumo → o que está incluso (bullets) → prazo → CTA**. O que decide a compra é a lista e o prazo, não a imagem; ela é âncora visual, não protagonista.

### 5. Cards de serviço descentralizados no desktop
O grid de 3 cards está encostado à esquerda do container. Corrija com `grid-template-columns: repeat(3, minmax(0, 1fr)); justify-content: center;` dentro do container de 1200px, ou `justify-items: stretch` com o container centralizado por `margin-inline: auto`. Verifique também que o card invertido (Landing page) não está com largura diferente dos outros.

### 6. Barra de ordem quebrada no mobile
O bloco "SE VOCÊ ESTÁ COMEÇANDO AGORA, A ORDEM É ESTA" só mostra dois passos e corta o resto. Corrija:
- Container com `display: flex; gap: var(--sp-5); overflow-x: auto; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch;` e padding lateral igual ao gutter.
- Cada passo: `flex: 0 0 auto; scroll-snap-align: start; min-width: 190px;`.
- Esconda a barra de rolagem (`scrollbar-width: none`) e adicione uma dica visual de que há mais conteúdo: um gradiente de fade na borda direita, do creme do card para transparente.
- No desktop continua em linha única sem rolagem.
**Confirme que os cinco passos são alcançáveis por rolagem e por teclado.**

### 7. Foto da seção "Sobre" — retrato circular
A foto está grande demais e domina a seção. Troque pelo formato circular:
- `width: clamp(140px, 34vw, 200px); aspect-ratio: 1; border-radius: 50%; object-fit: cover; object-position: center 20%;`
- Anel em volta: `border: 3px solid var(--paper-300)` mais `box-shadow: 0 0 0 1px var(--line-dark)`.
- **Centralizada acima do texto**, no desktop e no mobile — a seção deixa de ser duas colunas e vira uma coluna centralizada, com o texto em `max-width: 62ch` e alinhado à esquerda (só a foto e o título ficam centralizados).
- Continua colorida. Não aplique `grayscale`.

### 8. Nicho do projeto Estética Zezinho
O rótulo abaixo da imagem diz "ESTÉTICA". Troque para "ESTÉTICA AUTOMOTIVA" no card e no modal do projeto.

### 9. Remover a localização de toda a página
Tire qualquer menção a Salto, Salto/SP ou cidade específica: rodapé, seção Sobre, meta description, Open Graph e o JSON-LD (`ProfessionalService`) — no schema, remova `address`/`areaServed` local e, se quiser manter algo, use `areaServed: "BR"`. O texto da seção Sobre (item 12) menciona apenas "interior de São Paulo", o que é aceitável e deve ser mantido como está.

---

## PARTE 2 — INTERAÇÃO

### 10. Efeito de salto nos cards
Padronize o hover de "salto" em todos os cards da página: cards de serviço, cards de pilar, cards de projeto, card de atendimento e blocos `.paper` clicáveis.
```css
.card-lift{ transition: transform var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out); }
.card-lift:hover, .card-lift:focus-within{ transform: translateY(-8px); box-shadow: 0 24px 40px -18px rgba(11,11,11,.30); }
```
- Dentro de bloco preto, a sombra usa `rgba(0,0,0,.6)` e ganha um filete `0 0 0 1px var(--cyan-500)` para o card ficar legível sobre fundo escuro.
- Onde o destaque de aresta (`box-shadow: 6px 6px 0`) ainda fizer sentido — cards de serviço e o card de atendimento — ele pode **coexistir** com o salto, mas nunca no marquee de portfólio (ver item 2).
- Tudo desligado sob `prefers-reduced-motion: reduce`.
- Atualize a §12.8 do `DESIGN.md` registrando o hover-lift como interação permitida (ela é resposta a ação do usuário, não movimento ambiente).

### 11. Dar mais presença ao card "Você fala comigo, não com um robô"
O card está vazio demais. Sem criar seção nova nem quebrar o design system:
- Adicione uma faixa fina ciano no topo do card (`4px`, largura total, cantos superiores arredondados) — é preenchimento sobre creme, então respeita a regra de contraste da §13.
- Aumente o ícone de calendário para 40px e coloque-o dentro de um quadrado `--paper-300` de 64px com raio `--r-md`.
- Ao lado do CTA, acrescente três `.pill` em mono com garantias curtas: "Resposta no mesmo dia", "Sem intermediário", "Suporte após a entrega".
- Aplique o salto do item 10 com o filete ciano.
- Reduza a largura máxima do card para ~880px e centralize, para o conteúdo não ficar disperso.

---

## PARTE 3 — COPY

Siga o `COPY-BRIEF.md` para os critérios gerais. Os textos abaixo são **literais** e substituem o que houver hoje.

### 12. Textos exatos

**Portfólio — copy introdutória:**
> Negócios que agora explicam o próprio trabalho sem depender de você repetir tudo no WhatsApp.

**Pilar "Copy persuasiva" — descrição:**
> Textos humanizados e que conduzem o cliente até a compra.

**Modal de Tráfego pago — trocar o bullet:**
`Relatório mensal em linguagem de gente` → `Relatório mensal em linguagem simples`

**Seção Sobre — substituir o texto inteiro por:**
> Me chamo Danilo, tenho 22 anos e sou do interior de São Paulo.
>
> Trabalho com tecnologia há mais de cinco anos e sou formado em Gestão de Tecnologia da Informação. Depois de alguns anos na área, percebi que queria construir algo meu — e foi assim que entrei no marketing digital e descobri a criação de sites.
>
> Com o tempo, entendi que um site não precisa apenas ser bonito. Ele precisa transmitir confiança, posicionar uma marca e ajudar um negócio a crescer.
>
> É isso que busco em cada projeto: unir design, estratégia e propósito para criar uma presença digital à altura do negócio.
>
> Ainda estou construindo meu caminho. E talvez seja justamente por isso que eu leve cada projeto tão a sério.

Use exatamente esse texto. Não reescreva, não corte, não acrescente.

### 13. Prazos — corrigir em toda a página
Os prazos atuais estão errados. Os corretos:

| Serviço | Prazo |
|---|---|
| Landing page | 3 a 7 dias, dependendo do projeto |
| Site institucional | 7 a 15 dias, dependendo do projeto |
| Tráfego pago | anúncio no ar em 7 dias |

Sobre a verba de tráfego: **não informe valor**. A formulação é que a verba varia conforme o cliente e o objetivo, e que eu ajudo a definir junto com o cliente antes de começar.

Atualize em: modais de serviço, FAQ, e **o CTA final** — hoje ele promete "no ar em duas semanas", que não bate mais com 3 a 7 dias de landing page. Ajuste a headline do CTA final para um prazo coerente e verdadeiro. Verifique se algum outro bloco cita prazo.

### 14. Seção preta de benefícios
Substitua o conteúdo por exatamente três linhas, mantendo o estilo tipográfico atual:
```
+ CLIENTES
+ CREDIBILIDADE
+ CONVERSÕES
```

### 15. Passada geral de copy
Revise as demais seções conforme o `COPY-BRIEF.md`: hero (falar "seu cliente"), pilares, serviços, processo ("Do briefing ao site no ar, sem complicação"), performance, números e FAQ.

**Sobre o indicador "98":** só rotule como pontuação de performance se isso for verificável no projeto. Se não for, deixe sem rótulo ou remova o número. Não invente métrica.

**Sobre os números da seção de prova:** não invente, não aumente, não transforme métrica interna em promessa de resultado para o cliente.

**Critério:** se um bloco já estiver bom, mantenha. Não reescreva por reescrever. Ao final, liste o que manteve e o que reescreveu, com o motivo.

---

## PARTE 4 — TESTE COMPLETO

Com a skill `webapp-testing`, faça uma varredura final. Não pule esta parte e não substitua por leitura de código.

**Viewports:** 360×800, 390×844, 414×896, 768×1024, 1280×800, 1920×1080.

**Percorra e tire screenshot de:** cada seção da página; header no topo e encolhido; menu mobile aberto; cada um dos 3 modais de serviço, rolados até o fim; um modal de projeto; a barra de ordem rolada até o quinto passo; o FAQ com item aberto e fechado.

**Verifique:**
- nenhum overflow horizontal em nenhum viewport;
- todos os modais rolam com mouse, trackpad e toque;
- todos os cards saltam no hover sem serem cortados pelo container;
- alvos de toque com no mínimo 44×44px;
- foco visível e navegação completa por teclado (Tab, Enter, ESC);
- foco preso dentro dos modais e do menu, e devolvido ao elemento de origem ao fechar;
- `prefers-reduced-motion: reduce` desligando marquee, salto e reveals;
- nenhuma imagem quebrada, nenhum `console.error`;
- contraste AA em todo texto, nos dois fundos;
- nenhum texto ciano sobre creme;
- nenhuma menção a cidade em lugar nenhum;
- `100dvh` no lugar de `100vh` em toda a folha de estilo.

**Entrega:** liste cada arquivo modificado e o que mudou nele; liste cada bug encontrado no teste e como foi corrigido; e um checklist final confirmando os 15 itens acima.

## FIM DO PROMPT
