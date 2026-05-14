# Coliseu Folclórico

> Desafio técnico **Revi** — batalha de monstros do folclore brasileiro.

Uma aplicação React onde você cadastra monstros, monta duelos entre dois deles e assiste à batalha sendo resolvida round-a-round com narração ao vivo.

![status](https://img.shields.io/badge/stack-React%2018%20%2B%20TypeScript%20%2B%20Vite-blueviolet)
![tests](https://img.shields.io/badge/tests-vitest-success)

---

## Sumário

- [Como rodar](#como-rodar)
- [Stack](#stack)
- [Estrutura](#estrutura)
- [Algoritmo de batalha](#algoritmo-de-batalha)
- [Decisões de design](#decisões-de-design)
- [Narração com IA (opcional)](#narração-com-ia-opcional)
- [Testes](#testes)
- [Próximos passos](#próximos-passos)

---

## Como rodar

Pré-requisitos: **Node 18+** e npm/pnpm/yarn.

```bash
# instalar dependências
npm install

# subir o servidor de dev (porta 5173)
npm run dev

# build de produção
npm run build

# pré-visualizar o build
npm run preview

# rodar testes
npm test
```

Após `npm run dev`, abra <http://localhost:5173>. O navegador deve abrir sozinho.

> Os monstros que você criar ficam salvos no `localStorage` do navegador (chave `coliseu.monsters.v1`). Imagens enviadas no formulário são armazenadas por enquanto como base64 dentro desse mesmo registro. Para resetar o roster ao padrão, limpe o storage do site.

---

## Stack

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Framework | **React 18** | Pedido pelo desafio. |
| Linguagem | **TypeScript** estrito | Pedido pelo desafio + segurança de tipos no domínio. |
| Bundler | **Vite** | Setup zero-config, HMR rápido, build enxuto. |
| Estado | **Zustand** | Mais leve que Redux, mais explícito que Context, com persistência embutida. |
| Estilos | **CSS-in-JS inline + tokens globais** | Suficiente para um app de uma tela só, evita peso de Tailwind/styled-components. |
| Testes | **Vitest** | Roda o engine puro em milissegundos. Mesma API do Jest. |

Não dependemos de bibliotecas de animação — todo o motion é CSS + transitions React-controladas.

---

## Estrutura

```
src/
  domain/                  Camada pura — sem React, sem DOM
    types.ts                 Monster, BattleResult, Rarity etc.
    engine.ts                runBattle(), rarityOf(), hpAtRound()
    engine.test.ts           Testes unitários do engine
    data.ts                  Roster seed + elementos + ranges
  state/
    store.ts                 Zustand store (monstros, slots, batalha)
  narrator/
    useNarrator.ts           Hook que pede narração à IA (com fallback)
  components/
    Portrait.tsx             8 retratos SVG + fallback genérico
    HolographicCard.tsx      Carta TCG com tilt + foil holográfico
  screens/
    RosterScreen.tsx         Roster + slots de VS
    CreateScreen.tsx         Formulário com preview ao vivo
    BattleScreen.tsx         VS splash + arena animada
    ResultOverlay.tsx        Tela de vitória + scrubber de replay
  styles/
    global.css               Tokens, animações, botões base
  App.tsx                    Roteamento entre telas
  main.tsx                   Entry point
```

A regra é simples: **`domain/` não importa de `state/`, `components/` ou `screens/`**. Tudo nele é puro e testável sem mount React.

---

## Algoritmo de batalha

O engine é **puro e determinístico** — dados os mesmos dois monstros, sempre devolve o mesmo resultado.

Toda a batalha é calculada de uma só vez (em conformidade com o briefing). A UI consome um `BattleResult` imutável e o **reproduz** como animação, sem alterar nada.

### Fluxo

```ts
function runBattle(left: Monster, right: Monster): BattleResult
```

1. **Quem começa?**
   - Quem tem maior `speed`.
   - Em empate de velocidade, quem tem maior `attack`.
   - Em empate total, o `left` (escolha estável; o briefing não cobre esse caso).
2. **Para cada round** até alguém zerar:
   - `damage = max(1, attacker.attack - defender.defense)`
   - `defender.hp -= damage` (mínimo 0)
   - Cada round vira um objeto `BattleRound` no array `rounds`, registrando atacante, defensor, dano e HP antes/depois.
3. **Vencedor**: o atacante do último round (= quem desferiu o golpe que zerou o HP).

```
                       ┌───────────────┐
                       │  whoGoesFirst │   speed > / attack > /  primeiro arg
                       └───────┬───────┘
                               ▼
                  ┌─────────────────────────────┐
                  │  while (hp[a] > 0 && hp[b]) │
                  │    damage = max(1, ATQ−DEF) │
                  │    hp[def] -= damage        │
                  │    rounds.push(...)         │
                  └─────────────┬───────────────┘
                                ▼
                    winner_id = last.attacker_id
```

Uma trava de `MAX_ROUNDS = 5000` evita laço infinito teórico (com dano mínimo 1 e HP plausível, nunca é alcançada).

### Por que função pura?

- **Testável**: o engine roda no Node sem JSDOM.
- **Replay grátis**: `hpAtRound(battle, monsterId, idx)` recompõe o HP de qualquer round, alimentando o scrubber.
- **Determinismo**: mesma entrada → mesmo resultado → testes de regressão estáveis.

---

## Decisões de design

### Cartas TCG ao invés de linhas de tabela

A briefing diz que "design elegante conta pontos". Em vez de uma `<table>` de stats, cada monstro é uma **carta colecionável** com retrato, elemento, raridade calculada (`comum → mítica`, baseada na soma dos atributos) e foil holográfico no hover (`conic-gradient` + tilt 3D seguindo o mouse).

### Folclore brasileiro

O roster inicial traz 8 criaturas: Saci, Curupira, Boitatá, Iara, Mapinguari, Cuca, Mula-sem-Cabeça e Lobisomem. Cada um tem retrato SVG estilizado (silhueta + elementos icônicos do folclore — chapéu vermelho, cabelo de fogo, espiral de serpente, etc.) e uma lore curta.

### Batalha cinematográfica

A batalha é calculada de uma vez (briefing), mas **tocada** com:
- VS splash inicial
- HP bars com easing
- Damage numbers JRPG (tamanho proporcional ao dano)
- Hit-flash branco no defensor
- Screen-shake em golpes pesados (>50 de dano)
- Controles de pausa e velocidade (1× / 2× / 4×)
- Tela de resultado com **scrubber de replay** — você arrasta para ver o estado de qualquer round.

### Persistência

Apenas o **roster** é persistido (`localStorage`). Slots, batalha em curso e tela atual são efêmeros — refresh limpa.

As imagens personalizadas dos monstros também ficam no `localStorage`, codificadas como `data:image/...;base64,...` no campo `image_url`. Essa solução é intencionalmente provisória para o desafio local: evita backend e mantém o app funcional offline, mas não é ideal para produção por causa do limite de armazenamento do navegador.

Evolução planejada: mover uploads para um bucket S3 (ou armazenamento compatível), salvar apenas a URL/asset key no monstro e servir as imagens por CDN/presigned URLs conforme a estratégia de segurança.

---

## Narração com IA (opcional)

Quando a página é hospedada num ambiente que expõe `window.claude.complete` (host Anthropic), o hook `useNarrator`:

1. Monta um prompt com os dados completos da batalha já resolvida.
2. Faz **uma única chamada** pedindo um JSON com `intro`, `rounds[]` e `outro`.
3. Sincroniza cada linha com o round correspondente durante a reprodução.

Em qualquer outro contexto (dev local, build de produção sem o host), o hook cai num **fallback templated** — frases pré-prontas com variações por intensidade de dano. A UI nunca fica em branco. Nenhuma API key, nenhuma config.

---

## Testes

Cobrimos o engine de batalha com **Vitest** — função pura, fácil de garantir.

```bash
npm test
```

Cenários testados:
- mais rápido ataca primeiro
- empate de velocidade resolve pelo ataque
- dano mínimo é 1 quando ataque ≤ defesa
- dano = ataque − defesa caso contrário
- continuidade de HP entre rounds
- vencedor é o atacante do último round
- determinismo (mesma entrada, mesma saída)
- imutabilidade (não muta os monstros de entrada)
- soma de `total_damage_dealt` confere com os rounds
- `hpAtRound` retorna HP inicial em `idx = -1` e 0 para o perdedor no último round
- `rarityOf` classifica nos cinco tiers

---

## Próximos passos

Com mais tempo eu adicionaria:

- **Histórico de batalhas** — uma aba "Hall da Fama" mostrando vencedores anteriores.
- **Modo torneio** — 4 ou 8 monstros, chaveamento eliminatório.
- **Efeitos por elemento** — `fire` causa dano extra em `forest`, etc.
- **Som** — golpes, vitória, gritos de torcida. Web Audio sintético, sem precisar de assets.
- **Testes E2E** com Playwright (montar 2 monstros, iniciar batalha, validar vencedor).

---

Feito com cuidado para o desafio Revi 🦖
