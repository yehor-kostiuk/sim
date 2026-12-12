# Інструкція з розгортання та запуску — Startup Simulator (`v2.1.0`)

- **Версія випуску:** `v2.1.0`
- **Перевірений кандидат:** `v2.1.0-rc.2`

## 1. Вимоги до середовища

- **ОС:** Windows 10/11, macOS або Linux
- **Node.js:** `>= 22.0.0` та **npm:** `>= 10.0.0`
- **СУБД:** PostgreSQL `>= 15` (локально, Postgres.app або у Docker)

## 2. Налаштування та підготовка бази даних

1. Розпакуйте архів `sim-2.1.0.zip` в окремий каталог (наприклад, `~/deploy/sim-2.1.0` або `C:\deploy\sim-2.1.0`).
2. Створіть окрему базу даних у PostgreSQL:
   ```bash
   createdb sim_lr10_test
   ```
   _(або в SQL-консолі `psql`: `CREATE DATABASE sim_lr10_test;`)_
3. У каталозі `backend/` створіть файл `.env` із параметрами підключення до бази даних та портом сервера:
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sim_lr10_test?schema=public"
   STORAGE_MODE="prisma"
   PORT=3001
   ```
   _(Для Postgres.app на macOS вкажіть локального користувача без пароля, наприклад: `postgresql://yehor@localhost:5432/sim_lr10_test?schema=public`)_
4. У корені розпакованого пакета встановіть залежності та застосуйте міграції бази даних:
   ```bash
   npm ci
   npx --workspace=backend prisma generate
   npx --workspace=backend prisma migrate deploy
   ```

## 3. Запуск застосунку

1. **Запуск сервера (термінал 1):**

   ```bash
   npm run start --workspace=backend
   ```

   Очікуваний вивід: `Backend running on http://localhost:3001`.

2. **Запуск клієнтського застосунку (термінал 2):**
   ```bash
   npm run preview --workspace=frontend
   ```
   Після запуску відкрийте у браузері адресу **`http://localhost:5173`**.

## 4. Відомі неблокувальні обмеження (за результатами ЛР №9)

- Політика `cors()` у `backend/src/app.ts` налаштована без обмеження списку доменів (прийнятно для локального навчального середовища).
- Генерація випадкових ігрових подій (`backend/src/modules/actions/action.service.ts`) використовує стандартний генератор `Math.random()`.
