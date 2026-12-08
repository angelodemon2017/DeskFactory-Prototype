# Смена (прототип)

## ▶ [Играть / тест прототипа](https://deskfactory-prototype.vercel.app/)

[![СМЕНА — превью прототипа](https://deskfactory-prototype.vercel.app/assets/img/preview.png)](https://deskfactory-prototype.vercel.app/)

Часть 2 «Цех» (за флагом): [https://deskfactory-prototype.vercel.app/?management=1](https://deskfactory-prototype.vercel.app/?management=1)

Игра-прототип: вы менеджер цеха, за столом принимаете людей, андроидов и роботов. Документы, правила дня,
штамп «одобрить / отказать / заменить», итоги дня. Phaser 3 из CDN, без сборки.

## Запуск

```bash
python3 -m http.server 8080     # или: npm start
# открыть http://localhost:8080
```

Адрес с сидом (одинаковая очередь посетителей): `http://localhost:8080/?seed=14`

Управление: мышь; документы можно перетаскивать; наведение увеличивает документ; экран CRT (или `R`) — правила дня и статус смены; `A` — одобрить, `D` — отказать.

## Часть 2 «Цех» (флаг)

`http://localhost:8080/?management=1` — после стола расставлять нанятых по комнатам, утренний отчёт, бесконечные дни, три концовки. Без флага — только часть 1. Числа — `src/config/part2.js`, кнопка DBG (формула и симулятор) — выключить в `src/config/debug.js`. Подробно — `docs/DESIGN.md`. Баланс: `node tools/balance2.mjs 60 25`.

## Устройство

- Карта модулей, текущее состояние и план части 2 — **[docs/DESIGN.md](docs/DESIGN.md)**.
- `src/game/` — чистая логика без Phaser: `rules.js`, `visitors.js`, `inspection.js` (решения), `shift.js` (день), `economy.js`, `report.js`. `engine.js` реэкспортирует это же.
- `src/scenes/` — сцены: загрузка, меню, стол (`DeskScene`), итоги.
- `src/view/` — слой «вида»: `Character` (цельный спрайт или слои), `Document` + `Portrait.js` (фото из той же текстуры), `Hud`, `fx.js` (походка-покачивание и прочий сок), `placeholders.js`.
- Слои сцены: `bg_wall` → персонаж → `bg_booth` (окно с альфой). Точки правки — `assets/manifest.json` (`layout.depths`, `characters.*.headRect`).
- `assets/manifest.json` + `assets/img/` — арт по ключам. См. **ASSETS.md**.
- `tools/balance.mjs` — проверка баланса без браузера (`npm run balance`); `tools/shot.mjs` — автоигра и скриншоты в headless Chrome.

Места для арта и анимаций помечены `TODO(art)`, `TODO(animation)`, `TODO(juice)`, `TODO(sound)`:
`rg "TODO\(" src`

## Полный экран

На Android Chrome панели браузера (адресная строка и нижняя навигация) можно убрать двумя способами:

1. Кнопка **⛶** в правом верхнем углу (меню, стол, итоги). Повторное нажатие возвращает обычный режим. При входе игра пытается зафиксировать альбомную ориентацию. На iPhone кнопка скрыта: Safari не поддерживает Fullscreen API.
2. «Добавить на главный экран» в меню Chrome (или Safari). Приложение откроется без панелей браузера (`manifest.webmanifest`, `display: fullscreen`, `orientation: landscape`).

Положение и размер кнопки — `layout.fullscreen` в `assets/manifest.json`.
