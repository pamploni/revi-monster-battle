# Regras de Negócio

## Visão Geral

O Coliseu Folclórico é uma aplicação de batalha entre monstros inspirados no folclore brasileiro. O usuário pode consultar o roster inicial, criar monstros personalizados, selecionar dois combatentes e assistir a uma batalha calculada de forma determinística.

O objetivo principal é demonstrar uma experiência completa de cadastro, seleção, simulação e replay de combate com visual de cartas colecionáveis.

## Entidades

### Monstro

Um monstro representa um combatente disponível no roster.

Campos obrigatórios:

- `id`: identificador único e estável.
- `name`: nome exibido na carta e na batalha.
- `attack`: atributo ofensivo.
- `defense`: atributo defensivo.
- `speed`: atributo de velocidade.
- `hp`: pontos de vida iniciais.
- `image_url`: fonte do retrato.

Campos opcionais:

- `element`: elemento temático do monstro.
- `lore`: descrição curta de origem/lenda.

### Elemento

O elemento define cor, glifo e identidade visual do monstro.

Elementos atuais:

- `fire`: Fogo.
- `water`: Água.
- `forest`: Mata.
- `trick`: Trapaça.
- `shadow`: Sombra.
- `earth`: Terra.

### Batalha

Uma batalha é o resultado imutável do combate entre dois monstros.

Ela contém:

- snapshots dos dois combatentes no início.
- lado que começou.
- lista de rounds calculados.
- vencedor e perdedor.
- total de rounds.
- dano total causado por monstro.

## Regras de Cadastro

1. O nome do monstro deve ter pelo menos 2 caracteres.
2. O nome deve ser limitado a 28 caracteres.
3. A lore é opcional e limitada a 120 caracteres.
4. Os atributos devem respeitar os ranges definidos em `STAT_RANGES`.
5. Todo monstro criado pelo usuário recebe um `id` gerado localmente.
6. Monstros criados pelo usuário podem ser excluídos quando não estão selecionados em um slot de batalha.
7. Monstros seed do roster inicial não podem ser excluídos pela interface atual.

## Regras de Imagem

1. O usuário pode escolher um retrato built-in.
2. O usuário pode enviar uma imagem local no formulário de criação.
3. Imagens locais são convertidas para `data:image/...;base64,...`.
4. Enquanto o projeto não tiver backend, imagens enviadas ficam persistidas no `localStorage` junto com o monstro.
5. O limite atual de upload local é 1.5 MB por imagem.
6. URLs externas são suportadas pelo componente de retrato como fallback legado, mas não são o fluxo principal da UI.
7. Evolução planejada: substituir base64 local por upload em bucket S3 ou armazenamento compatível, salvando no monstro apenas URL pública, URL assinada ou asset key.

## Regras de Seleção de Combatentes

1. A batalha exige exatamente dois combatentes selecionados.
2. O primeiro slot representa o desafiante.
3. O segundo slot representa o oponente.
4. Ao tocar/clicar em uma carta:
   - se ela já está no slot esquerdo, ela é removida do slot esquerdo.
   - se ela já está no slot direito, ela é removida do slot direito.
   - se o slot esquerdo está vazio, ela entra no slot esquerdo.
   - se o slot direito está vazio, ela entra no slot direito.
   - se ambos estão preenchidos, ela substitui o oponente.
5. A ação de iniciar batalha só deve estar disponível quando ambos os slots estiverem preenchidos.

## Regras de Batalha

1. A batalha é calculada inteira de uma só vez antes da animação.
2. O engine é puro e determinístico.
3. Dados os mesmos dois monstros, o resultado deve ser sempre o mesmo.
4. O monstro mais rápido começa.
5. Em empate de velocidade, começa quem tiver maior ataque.
6. Em empate de velocidade e ataque, começa o monstro do lado esquerdo.
7. O dano de cada round é `max(1, attack - defense)`.
8. O HP do defensor nunca pode ficar abaixo de 0.
9. O vencedor é o atacante do round que reduz o HP do oponente a 0.
10. A batalha tem uma trava de segurança de 5000 rounds.

## Regras de Replay

1. A UI não recalcula a batalha durante a animação.
2. A UI reproduz o `BattleResult` já calculado.
3. O usuário pode pausar, continuar e alterar velocidade do playback.
4. Ao final, o usuário pode scrubbar rounds no resultado.
5. O replay deve recompor HP a partir dos dados imutáveis da batalha.

## Regras de Persistência

1. Apenas o roster é persistido.
2. Slots, tela atual e batalha em andamento são efêmeros.
3. A chave de storage atual é `coliseu.monsters.v1`.
4. Limpar o storage do navegador restaura o comportamento inicial com o roster seed.

## Regras de Narração

1. A narração com IA é opcional.
2. Se `window.claude.complete` estiver disponível, o app pode solicitar narração estruturada.
3. Se IA não estiver disponível, falhar ou retornar payload inválido, o app deve usar fallback local.
4. A UI nunca deve ficar sem narração por falta de IA.

## Regras de Responsividade

1. O app deve ser utilizável em navegadores desktop e mobile.
2. Cards podem reduzir proporcionalmente em telas pequenas.
3. A tela de criação deve funcionar em coluna única no mobile.
4. A batalha deve manter os dois combatentes visíveis em mobile.
5. Overlays devem permitir scroll quando o conteúdo exceder a altura disponível.

