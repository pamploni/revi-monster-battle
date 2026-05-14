# Sprints e Tasks por Fases

## Fase 0: Fundação do Projeto

Objetivo: estabelecer base técnica e domínio puro.

### Tasks

- Configurar React + TypeScript + Vite.
- Configurar Vitest.
- Criar tipos de domínio.
- Criar roster seed de monstros.
- Implementar engine determinístico.
- Implementar testes unitários do engine.
- Definir tokens visuais globais.

### Critérios de Aceite

- Projeto roda localmente.
- `npm test` passa.
- Engine não depende de React ou DOM.

### Status

Concluído.

## Fase 1: Roster e Cartas

Objetivo: entregar primeira experiência navegável com cartas de monstros.

### Tasks

- Criar componente `Portrait`.
- Criar componente `HolographicCard`.
- Criar tela de roster.
- Exibir monstros seed.
- Implementar seleção de slots Desafiante/Oponente.
- Implementar exclusão de monstros criados pelo usuário.

### Critérios de Aceite

- Usuário visualiza roster completo.
- Usuário seleciona dois combatentes.
- Cards mostram atributos, raridade e imagem.

### Status

Concluído.

## Fase 2: Criação de Monstros

Objetivo: permitir cadastro completo de monstros personalizados.

### Tasks

- Criar tela Forjar Monstro.
- Implementar formulário de nome, elemento e atributos.
- Implementar preview em tempo real da carta.
- Implementar lore opcional.
- Salvar novo monstro no store.
- Persistir roster no `localStorage`.

### Critérios de Aceite

- Usuário cria monstro válido.
- Monstro criado aparece no roster.
- Dados persistem após refresh.

### Status

Concluído.

## Fase 3: Batalha e Resultado

Objetivo: transformar seleção de combatentes em uma batalha animada.

### Tasks

- Integrar engine com store.
- Criar tela de batalha.
- Implementar VS splash.
- Implementar animação round a round.
- Exibir HP bars.
- Exibir dano por round.
- Implementar pausa e velocidade.
- Criar overlay de resultado.
- Criar timeline de replay.
- Implementar revanche.

### Critérios de Aceite

- Batalha só inicia com dois combatentes.
- Resultado é calculado antes da animação.
- Playback representa fielmente o `BattleResult`.
- Usuário consegue voltar ao roster ou jogar revanche.

### Status

Concluído.

## Fase 4: Narração

Objetivo: enriquecer a batalha com narração resiliente.

### Tasks

- Criar hook `useNarrator`.
- Implementar prompt para host de IA.
- Implementar parse seguro da resposta.
- Implementar fallback local.
- Sincronizar narração com rounds.

### Critérios de Aceite

- A batalha tem texto narrativo.
- Sem IA disponível, a UI continua funcional.
- Resposta inválida da IA não quebra a aplicação.

### Status

Concluído.

## Fase 5: Arena e Responsividade

Objetivo: melhorar apresentação visual e usabilidade em dispositivos mobile.

### Tasks

- Criar componente `Arena`.
- Substituir fundo simples da batalha por arena temática.
- Adicionar tochas e vagalumes.
- Criar hook `useMediaQuery`.
- Reduzir tamanho de cards em mobile.
- Adaptar roster para telas estreitas.
- Adaptar tela de criação para coluna única.
- Adaptar batalha para mobile.
- Adaptar overlay de resultado para scroll e layout empilhado.
- Trocar raiz para `100dvh`.

### Critérios de Aceite

- App abre em navegador mobile.
- Cards não estouram lateralmente.
- Tela de criação é utilizável em celular.
- Batalha mantém os combatentes visíveis.
- Resultado pode ser lido em telas pequenas.

### Status

Concluído.

## Fase 6: Upload Local de Imagens

Objetivo: remover a necessidade de colar URL manualmente para imagem do monstro.

### Tasks

- Criar área de upload na tela Forjar Monstro.
- Validar tipo de arquivo.
- Validar tamanho máximo.
- Converter imagem local para base64/data URL.
- Exibir preview da imagem selecionada.
- Salvar imagem no `localStorage` junto com o monstro.
- Documentar limitação local e plano futuro com S3.

### Critérios de Aceite

- Usuário seleciona imagem do dispositivo.
- Imagem aparece na carta de preview.
- Imagem persiste após salvar e recarregar.
- Arquivos acima do limite exibem erro.
- README registra estratégia atual e futura.

### Status

Concluído.

## Fase 7: Próximas Melhorias

Objetivo: evoluir o produto além do desafio técnico inicial.

### Tasks Planejadas

- Implementar histórico de batalhas.
- Implementar modo torneio.
- Implementar efeitos por elemento.
- Implementar áudio de batalha.
- Adicionar testes E2E com Playwright.
- Substituir armazenamento base64 por bucket S3.
- Criar camada de backend para upload e autenticação, se necessário.
- Criar estratégia de limpeza/migração do `localStorage`.

### Critérios de Aceite Futuros

- Usuário consulta batalhas anteriores.
- Usuário joga torneio de 4 ou 8 monstros.
- Imagens deixam de pesar no `localStorage`.
- Fluxos críticos são cobertos por testes E2E.

### Status

Planejado.

## Backlog Técnico

- Revisar se `tsconfig.tsbuildinfo` deve continuar versionado.
- Avaliar extração de estilos inline para componentes/stylesheet quando a UI crescer.
- Adicionar testes para store e fluxos de criação.
- Adicionar validação automatizada de responsividade.
- Adicionar tratamento de quota excedida no `localStorage`.
- Adicionar compressão client-side de imagem antes de salvar localmente.
- Adicionar migração de storage quando o schema mudar.

