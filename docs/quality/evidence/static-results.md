# Результати статичного аналізу коду — SonarQube (ЛР №9, `#21`)

## Параметри середовища та запуску

- **Інструмент:** SonarQube Community Build (локальний сервер `http://localhost:9000`) + SonarScanner (`@sonar/scan`).
- **Ключ проєкту:** `startup-simulator`
- **Профіль правил:** `Sonar way` (стандартний профіль якості).
- **Проаналізовані директорії:** `backend/src`, `frontend/src` (42 файли вихідного коду; виключено `**/*.test.ts`, `**/*.spec.ts`, `**/node_modules/**`, `**/dist/**`).
- **Гілка аналізу:** `fix/lr9-sonarqube-analysis` (базова версія `v2.1.0-rc.1`).

---

## Порівняння метрик «до → після»

| Метрика SonarQube             | Початковий скан (до виправлень) | Повторний скан (після виправлень) |      Цільовий критерій      |
| ----------------------------- | :-----------------------------: | :-------------------------------: | :-------------------------: |
| **Quality Gate**              |            `Passed`             |           **`Passed`**            |          `Passed`           |
| **Blocker / Critical issues** |            `0` / `0`            |           **`0` / `0`**           |          `0` / `0`          |
| **Загальна кількість Issues** |         `4` (`Medium`)          |        **`2` (`Medium`)**         | Усі досліджені / виправлені |
| **Reliability issues**        |         `2` (`Medium`)          |              **`0`**              | `0` підтверджених дефектів  |
| **Maintainability issues**    |               `0`               |              **`0`**              |   Без критичних зауважень   |
| **Security issues**           |         `2` (`Medium`)          |        **`2` (`Medium`)**         | Досліджені та обґрунтовані  |
| **Duplications**              |     `1.7%` (загальний код)      |      **`0.0%` (новий код)**       |           ≤ 3.0%            |

---

## Детальний розбір виявлених зауважень

### 1. Усунені дефекти надійності (`Reliability` — 2 → 0)

1. **`frontend/src/pages/game/GamePage.tsx` (рядок 129)** — _Promises must be awaited, end with a call to `.catch`, end with a call to `.then` with a rejection handler or be explicitly marked as ignored with the `void` operator._
   - **Причина:** виклик `navigate(AppRoute.ROOT)` у React Router v7 повертає `void | Promise<void>`, який не був явно оброблений.
   - **Виправлення:** додано оператор `void` (`void navigate(AppRoute.ROOT);`), що підтвердило навмисне ігнорування промісу після успішного видалення компанії.

2. **`frontend/src/pages/start/StartPage.tsx` (рядок 39)** — аналогічне попередження щодо необробленого виклику `navigate(...)`.
   - **Виправлення:** замінено на `void navigate(\`/companies/\${created.id}\`);`.

---

### 2. Досліджені зауваження безпеки (`Security` — 2 `Medium`, залишено з обґрунтуванням)

1. **`backend/src/app.ts` (рядок 8)** — _Make sure that enabling CORS is safe here._ (`Security`, `Medium`).
   - **Обґрунтування:** увімкнення `cors()` необхідне для крос-доменної взаємодії між локальним клієнтом Vite (`http://localhost:5173`) та API-сервером Express (`http://localhost:3001`). Для продакшн-середовища обмеження списку дозволених доменів (`origin`) виноситься у конфігурацію оточення.

2. **`backend/src/modules/actions/action.service.ts` (рядок 38)** — _Make sure that using this pseudorandom number generator is safe here._ (`Security`, `Medium`).
   - **Обґрунтування:** функція `Math.random()` використовується виключно для розрахунку ймовірностей ігрових подій у бізнес-логіці симулятора та не застосовується для генерації токенів, паролів чи криптографічних ключів.
