# Ficha de treino

App pessoal de treino de academia: fichas com séries, repetições e aparelhos substitutos,
registro uma série por vez, recordes, sugestão de peso padrão e biblioteca com ~300 exercícios ilustrados.

Feito em HTML, CSS e JavaScript puro (módulos ES), **sem etapa de build**: o que está no
repositório é exatamente o que roda no navegador.

## Estrutura

```
index.html              casca da página (carrega CSS e js/main.js)
manifest.webmanifest    dados para "Adicionar à Tela de Início"
sw.js                   service worker: guarda o app para abrir sem internet
icons/                  ícones do app

css/
  base.css              cores (variáveis), reset, botões, animações
  layout.css            estrutura geral, barra de navegação, cartões
  home.css              tela inicial
  workout.css           página da ficha
  editor.css            edição da ficha
  session.css           treino em andamento
  sheets.css            painéis, cronômetro de descanso, avisos

js/
  main.js               ponto de entrada
  core/
    utils.js            formatação, ícones, avisos
    store.js            dados (localStorage; dentro do Claude, sincroniza com a conta)
    stats.js            histórico, recordes, passo de carga, sugestão de peso
  data/
    poses.js            posições-base do boneco e peças de equipamento
    exercises.js        biblioteca de exercícios
  ui/
    state.js            estado da tela atual
    router.js           desenha a tela atual / troca de tela
    figure.js           desenha a ilustração SVG de cada exercício
    sheets.js           seletor de exercício e confirmações
    timers.js           descanso e tempo de treino
  views/                uma tela por arquivo (home, workout, editor, session, history, library)
  actions/
    flows.js            começar/finalizar treino, trocar aparelho, painéis
    events.js           cliques, toque rápido no celular, deslizar, campos
```

## Rodar no computador

Módulos ES não abrem direto pelo arquivo (`file://`); use um servidor local na pasta do projeto:

```bash
python -m http.server 8000
# ou
npx serve .
```

e abra `http://localhost:8000`.

## Publicar (GitHub Pages)

1. Suba esta pasta para um repositório público.
2. **Settings → Pages → Deploy from a branch → `main` / `root`**.
3. O app fica em `https://<usuario>.github.io/<repositorio>/`.
4. No iPhone: abra no **Safari → Compartilhar → Adicionar à Tela de Início**.

**Ao publicar uma atualização**, mude `CACHE` em `sw.js` (ex.: `ficha-v2` → `ficha-v3`) para o
celular baixar os arquivos novos.

## Adicionar um exercício

Em `js/data/exercises.js`, adicione uma linha no grupo certo:

```js
['id-unico', 'Nome que aparece', 'Grupo', { ...SIT, e: [58, 40], w: [72, 36], q: [...SEAT] }],
```

- O **id** é o que fica salvo nas fichas: nunca mude o id de um exercício existente.
- A pose é um boneco num quadro 100×100 (chão em y = 91): `h` cabeça, `n` pescoço/ombro,
  `hp` quadril, `e`/`w` cotovelo/mão, `k`/`f` joelho/pé; `e2`, `w2`, `k2`, `f2` são o braço e a perna de trás.
- `q` é o equipamento: `ln` (barra), `pad` (estofado), `rect`, `bench`, `pul` + `thin` (polia e cabo),
  `plate` (anilha), `db`/`dbv` (halter), `roll`, `kb`. Atalhos prontos ficam em `js/data/poses.js`.

## Dados

- Fora do Claude, tudo fica no `localStorage` do aparelho (chave `ficha.v1`).
- Use **Ajustes → Copiar backup / Restaurar** para guardar ou levar os dados para outro aparelho.
