# ALTERACOES-04.md — mensagens de WhatsApp, ajuste de CTAs e CTA do portfólio

> Cole no Claude Code o trecho entre "INÍCIO DO PROMPT" e "FIM DO PROMPT", com a pasta `dregermkt` aberta.
> Rodada curta e focada. Não mexe em cor, tipografia, layout de seção nem conteúdo de copy fora do que está listado.

---

## INÍCIO DO PROMPT

A landing page está funcionando. Esta rodada trata só de três coisas: as mensagens pré-preenchidas do WhatsApp, o texto de duas CTAs, e a inclusão de um CTA que está faltando depois do portfólio.

**Leia antes de começar:** `WHATSAPP-CTAS.md` (a tabela de mensagens é a fonte da verdade deste prompt) e `DESIGN.md` §13 (regra de contraste do ciano) e §6 (componentes de botão).
**Não reconstrua nada.** Cada item é pontual.

---

### 1. Mensagens pré-preenchidas do WhatsApp

Hoje todos os links de WhatsApp usam a mesma mensagem, ou nenhuma. Cada elemento passa a ter a sua, conforme a tabela de `WHATSAPP-CTAS.md`.

**Implementação:**
- Centralize num único módulo, `js/whatsapp.js`, que exporta o número e uma função construtora:
```js
const PHONE = '5511993459024';
export function waLink(message){
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
}
```
- Nenhum link de WhatsApp pode ser montado por concatenação de string crua no HTML — acento e pontuação quebram a URL. Todos passam por `encodeURIComponent`.
- Guarde as mensagens num objeto único (`WA_MESSAGES`), com uma chave por origem, para ficar fácil editar depois sem caçar string espalhada pelo projeto.
- Todo link de WhatsApp recebe `target="_blank"` e `rel="noopener"`.
- Se o número aparecer hardcoded em qualquer outro arquivo, substitua pela constante do módulo. Ele deve existir em um lugar só.

**Origens a cobrir** (mensagens exatas em `WHATSAPP-CTAS.md`, não invente variação):
header · hero · modal do serviço 01 (landing) · modal do serviço 02 (institucional) · modal do serviço 03 (tráfego) · modal de projeto · seção de performance · card "Você fala comigo, não com um robô" · CTA final · botão flutuante · rodapé · CTA novo do portfólio (item 3 deste prompt).

**Modal de projeto — mensagem dinâmica.** A mensagem contém `{NOME_DO_PROJETO}`, preenchido em runtime com o nome do projeto aberto: Instituto Barbato, Método Impacto, Grupo Xadrez, Deivide Bartholomeu, Barbato Bio, Estética Zezinho, Gabriela Guimarães Makeup, Diamante Nails. Pegue o nome do mesmo dado que já popula o título do modal — não crie uma segunda lista de nomes, que sai de sincronia na primeira edição.

**Validação:** abra cada link gerado e confirme que o WhatsApp Web carrega com a mensagem completa, acentuada e legível. Nenhuma mensagem pode chegar truncada ou com `%C3%A3` visível.

---

### 2. Corrigir o texto de duas CTAs

**2.1 Card "Você fala comigo, não com um robô".**
O botão diz "Falar comigo agora", que está na voz do Dreger. O botão é o visitante falando, não ele. Troque para:
> **Quero falar com você**

O título do card continua como está — ali é o Dreger falando, e está correto.

**2.2 Seção de performance ("Bonita todo mundo faz. A minha também é rápida").**
O botão diz "Quero uma página rápida". Velocidade é meio, não fim — ninguém procura por isso. Troque para:
> **Quero um orçamento**

Mantenha o estilo de botão que cada um já tem. Nenhuma outra CTA da página muda de texto.

---

### 3. CTA novo abaixo do carrossel de projetos

Hoje existe um vão longo entre o portfólio e a seção de serviços, sem nenhuma saída. Quem se convence olhando os projetos precisa rolar muito até achar um botão.

Acrescente, **imediatamente abaixo do marquee de portfólio e ainda dentro da mesma seção**:
- Uma linha curta em `--muted`, alinhada ao centro: "Quer algo assim para o seu negócio?"
- Um **botão secundário** logo abaixo (o de borda, não o preenchido) com o texto: **Quero um orçamento**
- Espaçamento: `margin-top: var(--sp-7)`, e o conjunto centralizado no container.

**Use botão secundário, não primário.** A página já tem CTA primário no header, na hero, nos modais, no card de atendimento e no fecho. Mais um preenchido aqui achata a hierarquia e enfraquece o CTA final, que é o mais importante. Aqui o objetivo é oferecer uma saída para quem já se convenceu, sem interromper quem ainda está explorando.

A mensagem de WhatsApp deste botão está no adendo de `WHATSAPP-CTAS.md`.

Não crie seção nova, não adicione divisor, não mexa no marquee.

---

### 4. Verificação

Com a skill `webapp-testing`, em 360×800 e 1280×800:
- Clique em **todos** os links de WhatsApp da página e confirme que cada um abre com a mensagem correta e distinta. Liste, no final, cada elemento e a mensagem que ele gerou — quero conferir que nenhuma se repete indevidamente.
- Abra pelo menos três modais de projeto diferentes e confirme que o nome no link acompanha o projeto aberto.
- Confirme que o botão novo do portfólio não gera overflow no mobile e que o alvo de toque tem no mínimo 44×44px.
- Confirme que nenhuma CTA ficou com texto na voz errada: todo botão fala na voz do visitante ("quero", "falar com você"), nunca na do Dreger.

**Entrega:** liste os arquivos modificados, a tabela final de elemento → mensagem gerada, e confirme que o número de telefone existe em um único lugar do código.

## FIM DO PROMPT
