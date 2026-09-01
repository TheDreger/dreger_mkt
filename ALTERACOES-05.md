# ALTERACOES-05.md — Meta Pixel e eventos de conversão

> Cole no Claude Code o trecho entre "INÍCIO DO PROMPT" e "FIM DO PROMPT", com a pasta `dregermkt` aberta.
> Rodada de instrumentação. Não altera design, layout nem copy.

---

## INÍCIO DO PROMPT

Instale o Meta Pixel na landing page e instrumente os eventos de conversão.

**Leia antes:** `WHATSAPP-CTAS.md` — as chaves de origem definidas lá são as mesmas que vão nos parâmetros dos eventos.
**Não altere** design, layout ou copy nesta rodada.

---

### 1. Código base do pixel

Cole no `<head>` do `index.html`, o mais alto possível, **antes** de qualquer outro `<script>` e antes dos `<link>` de fonte:

```html
<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1969205817041828');
fbq('track', 'PageView');
</script>
<noscript><img height="1" width="1" style="display:none"
src="https://www.facebook.com/tr?id=1969205817041828&ev=PageView&noscript=1"
/></noscript>
<!-- End Meta Pixel Code -->
```

O `<noscript>` pode ficar no `<head>` mesmo (é válido), mas se preferir, mova só ele para logo depois da abertura do `<body>`.

Adicione `connect.facebook.net` e `www.facebook.com` ao `preconnect` do `<head>`, para não atrasar o LCP.

---

### 2. Evento de contato — um só evento, origem por parâmetro

**Não crie um evento diferente por seção.** O algoritmo da Meta precisa de volume num único evento para sair da fase de aprendizado; espalhar as conversões em oito eventos distintos impede a otimização. Todos os cliques de WhatsApp disparam o mesmo evento padrão `Contact`, e a origem vai como parâmetro.

Em `js/whatsapp.js` (criado na rodada anterior), acrescente o disparo dentro da própria função que monta o link, para nenhum ponto da página escapar:

```js
export function trackContact(origin, extra = {}){
  if (typeof window.fbq !== 'function') return;   // pixel bloqueado ou ainda carregando
  window.fbq('track', 'Contact', { content_name: origin, ...extra });
}
```

Ligue um listener de `click` em todo elemento com link de WhatsApp, disparando `trackContact` com a chave de origem correspondente. Use estas chaves, iguais às de `WHATSAPP-CTAS.md`:

`header` · `hero` · `portfolio_cta` · `servico_landing` · `servico_institucional` · `servico_trafego` · `projeto_modal` · `performance` · `atendimento` · `cta_final` · `float_whatsapp` · `rodape`

No caso do modal de projeto, passe também o nome do projeto:
```js
trackContact('projeto_modal', { content_category: nomeDoProjeto });
```

**Cuidado com a navegação:** o clique abre o WhatsApp em nova aba (`target="_blank"`), então o disparo não é interrompido — não use `setTimeout` nem `preventDefault` para "garantir" o envio. Isso só criaria atraso perceptível.

---

### 3. Eventos secundários

- **`ViewContent`** ao abrir cada modal de serviço ou de projeto, com `content_name` igual à chave do serviço ou ao nome do projeto. Dispara uma vez por abertura.
- **`Lead`**: não use por enquanto. Não existe formulário na página, e marcar clique de WhatsApp como `Lead` infla a métrica sem corresponder a lead de verdade. Se um dia entrar formulário, `Lead` fica reservado para ele.

Nada de evento de scroll depth ou tempo de página. Eles poluem o painel e não servem para otimização.

---

### 4. Aviso de cookies (LGPD)

O pixel grava cookie no navegador do visitante, o que exige transparência sob a LGPD. Adicione um aviso mínimo, discreto:

- Faixa fixa no rodapé da viewport, fundo `--ink-900`, texto `--paper-on-dark`, `--fs-sm`, aparecendo 1,5s após o carregamento.
- Texto: "Este site usa cookies para medir o desempenho dos anúncios. Ao continuar navegando, você concorda com isso." Mais um link "Saiba mais" apontando para a política de privacidade (se ainda não existir a página, o link fica omitido por enquanto).
- Botão "Entendi" que fecha e grava a escolha em `localStorage`, para não reaparecer.
- Não pode cobrir o botão flutuante de WhatsApp nem nenhum CTA. Enquanto a faixa estiver visível, o botão flutuante sobe o equivalente à altura dela.
- Segue o design system: `.paper`/bloco preto, sem cor nova, sem animação chamativa.

Se o aviso for recusado por decisão do dono do projeto, ele pode ser removido depois — mas implemente nesta rodada.

---

### 5. Verificação

Com a skill `webapp-testing`:
- Confirme que `fbq` existe em `window` e que o `PageView` dispara uma única vez no carregamento (não duplicado).
- Clique em cada link de WhatsApp e capture, no console ou pela aba de rede, a chamada correspondente — confirme que o parâmetro `content_name` bate com a origem certa e que nenhuma origem está repetida ou faltando.
- Abra três modais de projeto diferentes e confirme que o `content_category` acompanha o projeto aberto.
- Confirme que o site continua funcionando com o pixel bloqueado (simule removendo `window.fbq`): nenhum `console.error`, nenhum link quebrado.
- Rode o Lighthouse mobile e reporte o impacto do pixel no LCP.

**Entrega:** liste os arquivos modificados, a tabela final de origem → evento → parâmetros, e confirme que o ID do pixel aparece em um único lugar do código.

## FIM DO PROMPT
