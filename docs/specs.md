# Specs

## Produto

### Nome

Coliseu Folclórico.

### Objetivo

Permitir que usuários criem, selecionem e batalhem com monstros inspirados no folclore brasileiro, com uma experiência visual de cartas colecionáveis e batalha animada.

### Público-alvo

- Avaliadores técnicos da Revi.
- Usuários interessados em simulações simples de batalha.
- Desenvolvedores lendo o projeto como demonstração de arquitetura React + TypeScript.

## Escopo Atual

### Incluído

- Roster inicial com 8 monstros do folclore brasileiro.
- Criação de monstros personalizados.
- Upload local de imagem para monstros criados.
- Persistência do roster em `localStorage`.
- Seleção de dois combatentes.
- Batalha determinística calculada em rounds.
- Playback animado da batalha.
- Narração opcional via host de IA, com fallback local.
- Resultado com vencedor, estatísticas e replay.
- Layout responsivo para desktop e mobile.

### Fora do Escopo Atual

- Autenticação.
- Backend.
- Ranking multiusuário.
- Upload real para storage remoto.
- Sincronização entre dispositivos.
- Multiplayer em tempo real.
- Regras elementais de vantagem/desvantagem.
- Áudio.

## Requisitos Funcionais

### RF-01: Visualizar Roster

O usuário deve visualizar todos os monstros disponíveis como cartas.

Critérios:

- Monstros seed aparecem ao abrir a aplicação.
- Monstros criados pelo usuário aparecem após cadastro.
- Cada carta exibe nome, elemento, retrato, atributos, raridade e poder total.

### RF-02: Criar Monstro

O usuário deve poder criar um novo monstro.

Campos:

- Nome.
- Elemento.
- HP.
- Ataque.
- Defesa.
- Velocidade.
- Imagem do monstro.
- Lore opcional.

Critérios:

- O botão de adicionar fica bloqueado sem nome válido.
- A carta de preview atualiza em tempo real.
- O monstro salvo aparece no roster.

### RF-03: Selecionar Imagem

O usuário deve poder escolher a imagem do monstro sem colar URL manualmente.

Critérios:

- Permitir upload local de imagem.
- Aceitar formatos comuns de imagem.
- Converter a imagem para base64/data URL.
- Salvar a imagem junto com o monstro no `localStorage`.
- Manter retratos built-in como alternativa.
- Exibir feedback quando o arquivo exceder o limite.

### RF-04: Selecionar Combatentes

O usuário deve selecionar dois monstros para batalha.

Critérios:

- Primeiro monstro selecionado ocupa o slot Desafiante.
- Segundo monstro selecionado ocupa o slot Oponente.
- Clicar novamente em uma carta selecionada remove o monstro do slot.
- Com dois slots preenchidos, o botão de iniciar batalha é habilitado.

### RF-05: Executar Batalha

O usuário deve iniciar uma batalha entre os dois combatentes.

Critérios:

- A batalha é calculada integralmente antes do playback.
- O playback exibe ataques round a round.
- HP, dano e estado visual dos combatentes são atualizados conforme o resultado.
- O usuário pode pausar e alterar velocidade.

### RF-06: Exibir Resultado

Ao final da batalha, o usuário deve ver o resultado.

Critérios:

- Exibir vencedor.
- Exibir perdedor.
- Exibir total de rounds.
- Exibir dano total causado por cada combatente.
- Exibir HP restante do vencedor.
- Permitir revanche.
- Permitir voltar ao roster.

### RF-07: Replay

O usuário deve revisar rounds anteriores.

Critérios:

- Timeline permite escolher um round.
- O round selecionado mostra atacante, defensor, dano e HP do defensor.
- O replay deve usar o resultado já calculado, sem recalcular batalha.

## Requisitos Não Funcionais

### RNF-01: Type Safety

O projeto deve manter TypeScript estrito.

### RNF-02: Separação de Domínio

`src/domain` não deve depender de React, Zustand, DOM ou telas.

### RNF-03: Performance Local

O app deve rodar em navegador moderno sem backend.

### RNF-04: Responsividade

O app deve funcionar em viewport mobile e desktop.

Breakpoints usados atualmente:

- Mobile geral: até 720-820px, dependendo da tela.
- Tiny/mobile estreito: até 420px.
- Altura curta em batalha: até 680px.

### RNF-05: Resiliência de Narração

A indisponibilidade da IA não pode quebrar a experiência.

### RNF-06: Persistência Local

O app deve persistir roster em `localStorage` usando Zustand Persist.

### RNF-07: Limite de Upload Local

Enquanto imagens forem salvas em base64 no browser, o upload deve ter limite conservador para reduzir risco de exceder quota do `localStorage`.

## Especificação Técnica

### Stack

- React 18.
- TypeScript.
- Vite.
- Zustand.
- Vitest.
- CSS global + estilos inline por componente.

### Estrutura Principal

- `src/domain`: tipos, dados seed, engine e testes.
- `src/state`: store Zustand.
- `src/components`: componentes visuais reutilizáveis.
- `src/screens`: telas de fluxo principal.
- `src/narrator`: hook de narração.
- `src/hooks`: hooks utilitários.
- `src/styles`: tokens globais e animações.

### Persistência

Chave: `coliseu.monsters.v1`.

Persistido:

- `monsters`.

Não persistido:

- slots.
- batalha atual.
- tela atual.
- estado de playback.

### Imagens

Fontes aceitas:

- `portrait:<key>` para retratos built-in.
- `data:image/...;base64,...` para uploads locais.
- URLs externas como suporte legado do componente `Portrait`.

Estratégia futura:

- Upload em bucket S3.
- Salvar asset key ou URL no monstro.
- Servir por CDN ou URL assinada.
- Remover base64 do estado persistido.

## Fluxos de Usuário

### Fluxo: Criar Monstro

1. Usuário entra em Forjar Monstro.
2. Preenche nome.
3. Escolhe elemento.
4. Ajusta atributos.
5. Seleciona imagem local ou retrato built-in.
6. Opcionalmente escreve lore.
7. Confere preview.
8. Adiciona ao roster.

### Fluxo: Iniciar Batalha

1. Usuário seleciona um monstro para Desafiante.
2. Usuário seleciona outro monstro para Oponente.
3. Botão de batalha habilita.
4. Usuário inicia batalha.
5. App calcula `BattleResult`.
6. App reproduz animação.
7. App exibe resultado.

### Fluxo: Rever Resultado

1. Usuário chega ao overlay final.
2. Usa timeline para inspecionar round.
3. Pode iniciar revanche.
4. Pode voltar ao roster.

## Critérios de Aceite Gerais

- `npm run build` deve passar.
- `npm test` deve passar.
- O app deve abrir no navegador desktop.
- O app deve ser utilizável em navegador mobile.
- O cadastro deve salvar monstro com imagem local.
- O roster deve persistir após refresh.
- Batalhas devem ser determinísticas.

