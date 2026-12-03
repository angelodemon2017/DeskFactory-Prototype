# Смена (прототип)

Игра-прототип: вы менеджер цеха, за столом принимаете людей, андроидов и роботов. Документы, правила дня,
штамп «одобрить / отказать / заменить», итоги дня. Phaser 3 из CDN, без сборки.

## Запуск

```bash
python3 -m http.server 8080     # или: npm start
# открыть http://localhost:8080
```

Адрес с сидом (одинаковая очередь посетителей): `http://localhost:8080/?seed=14`

Управление: мышь; документы можно перетаскивать; наведение увеличивает документ; `R` — правила, `A` — одобрить, `D` — отказать.

## Устройство

- `src/game/` — чистая логика без Phaser: `rules.js` (правила и дни), `visitors.js` (генератор документов), `engine.js` (деньги, мораль, итоги).
- `src/scenes/` — сцены: загрузка, меню, стол (`DeskScene`), итоги.
- `src/view/` — слой «вида»: `Character` (цельный спрайт или слои), `Document` + `Portrait.js` (фото из той же текстуры), `Hud`, `fx.js` (походка-покачивание и прочий сок), `placeholders.js`.
- Слои сцены: `bg_wall` → персонаж → `bg_booth` (окно с альфой). Точки правки — `assets/manifest.json` (`layout.depths`, `characters.*.headRect`).
- `assets/manifest.json` + `assets/img/` — арт по ключам. См. **ASSETS.md**.
- `tools/balance.mjs` — проверка баланса без браузера (`npm run balance`); `tools/shot.mjs` — автоигра и скриншоты в headless Chrome.

Места для арта и анимаций помечены `TODO(art)`, `TODO(animation)`, `TODO(juice)`, `TODO(sound)`:
`rg "TODO\(" src`
