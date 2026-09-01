# WHATSAPP-CTAS.md — mensagens pré-preenchidas por elemento

> Cada botão da página gera uma mensagem diferente. A diferença é natural (o cliente não percebe que é um rastreador), mas é única o bastante para você saber de onde ele veio só de ler a primeira linha.

## Regras de implementação

- Formato: `https://wa.me/5511993459024?text=` + a mensagem com `encodeURIComponent()`.
- **Nunca** monte a URL concatenando string crua — acento e pontuação quebram o link.
- Mantenha cada mensagem abaixo de ~120 caracteres. Acima disso o WhatsApp trunca a pré-visualização em alguns aparelhos.
- Todos os links de WhatsApp: `target="_blank" rel="noopener"`.
- A mensagem tem que ser enviável do jeito que chega. O cliente não digita nada.

## Tabela de mensagens

| Elemento | Mensagem |
|---|---|
| **Header — "Quero um orçamento"** | Oi Danilo, tudo bem? Cheguei pelo seu site e queria um orçamento. |
| **Hero — "Quero minha página"** | Oi Danilo, tudo bem? Quero uma página para o meu negócio. |
| **Card de serviço 01 (modal) — Landing page** | Oi Danilo, tudo bem? Vi o serviço de landing page e quero saber mais. |
| **Card de serviço 02 (modal) — Site institucional** | Oi Danilo, tudo bem? Vi o serviço de site institucional e quero saber mais. |
| **Card de serviço 03 (modal) — Tráfego pago** | Oi Danilo, tudo bem? Vi o serviço de tráfego pago e quero saber mais. |
| **Modal de projeto** (dinâmico por projeto) | Oi Danilo, tudo bem? Vi o projeto do(a) {NOME_DO_PROJETO} no seu site e queria algo parecido. |
| **Seção de performance** | Oi Danilo, tudo bem? Quero uma página rápida como a que você mostra no site. |
| **Card "Você fala comigo, não com um robô"** | Oi Danilo, tudo bem? Queria falar direto com você sobre um projeto. |
| **CTA final ("Sua próxima página...")** | Oi Danilo, tudo bem? Quero começar meu projeto. Pode me passar um orçamento? |
| **Botão flutuante de WhatsApp** | Oi Danilo, tudo bem? |
| **Rodapé — link de WhatsApp** | Oi Danilo, tudo bem? Queria tirar uma dúvida sobre criação de site. |

### Nota sobre o modal de projeto
`{NOME_DO_PROJETO}` é preenchido em runtime com o nome do projeto aberto (Instituto Barbato, Método Impacto, Grupo Xadrez, Deivide Bartholomeu, Barbato Bio, Estética Zezinho, Gabriela Guimarães Makeup, Diamante Nails). Essa é a mensagem mais valiosa do conjunto: ela te diz **qual trabalho** convenceu a pessoa, o que serve tanto para o atendimento quanto para decidir qual projeto destacar no topo do portfólio.

### Como ler as origens
- "Cheguei pelo seu site" → header, pessoa que subiu de volta para pedir preço.
- "Quero uma página para o meu negócio" → hero, decidiu na primeira dobra.
- "Vi o serviço de..." → leu o modal do serviço, sabe o que quer.
- "Vi o projeto do(a)..." → portfólio convenceu.
- "Quero uma página rápida" → argumento técnico pegou.
- "Falar direto com você" → o diferencial de atendimento pegou.
- "Quero começar meu projeto" → leu a página inteira. É o lead mais quente.
- "Oi Danilo, tudo bem?" sozinho → botão flutuante, pessoa com pressa ou em dúvida.

### Adendo — CTA abaixo do portfólio

| Elemento | Mensagem |
|---|---|
| **Botão secundário abaixo do carrossel de projetos** | Oi Danilo, tudo bem? Gostei dos projetos do seu site e queria um orçamento. |

Leitura de origem: "Gostei dos projetos" → o portfólio convenceu, mas a pessoa não abriu nenhum modal específico. Diferente de "Vi o projeto do(a)...", que identifica o trabalho exato.

### Adendo — página de erro 404

| Elemento | Mensagem |
|---|---|
| **CTA secundário da página 404** | Oi Danilo, tudo bem? Cliquei num link do seu site que não abriu. Pode me ajudar? |

Chave de origem: `erro_404`. Leitura: além de abrir a conversa, essa é a única mensagem do conjunto que também **reporta um defeito** — se ela chegar, existe link quebrado apontando para o site (interno, de anúncio ou de fora). Vale conferir a origem do tráfego no Analytics quando aparecer.
