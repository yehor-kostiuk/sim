# Startup Simulator (`sim`)

Вебзастосунок-симулятор управління технологічним стартапом. Гравець створює компанію, наймає працівників, виконує тижневі управлінські дії, реагує на випадкові події та відстежує фінансові й продуктові показники розвитку від етапу `Seed` до `Exit`.

## Структура монорепозиторію

- `shared/` (`@sim/shared`) — спільні типи предметної області, DTO та константи.
- `backend/` — REST API на Node.js / Express + TypeScript, бізнес-логіка симуляції та шар доступу до даних на Prisma 7 + PostgreSQL.
- `frontend/` — клієнтський застосунок на React + TypeScript + Vite.
- `model/` — вихідні моделі та діаграми проєкту.
- `docs/` — проєктна документація (`docs/design.md`), діаграми (`docs/images/`) та звіти спринтів (`docs/sprints/`).

## Вимоги до середовища

- **Node.js** `>= 22.0.0`
- **npm** `>= 10.0.0`
- **PostgreSQL** `>= 15` (локально або у Docker)

## Налаштування та запуск

### 1. Встановлення залежностей

```bash
npm install
```

### 2. Налаштування бази даних PostgreSQL

Створіть базу даних у PostgreSQL (наприклад, `startup_simulator`) та задайте змінні середовища у файлі `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/startup_simulator?schema=public"
STORAGE_MODE="prisma"
PORT=3001
```

> **Примітка:** Значення `STORAGE_MODE="memory"` дозволяє запустити сервер у режимі збереження в оперативній пам'яті (`InMemoryCompanyRepository`) без підключення до PostgreSQL.

### 3. Генерація Prisma Client та застосування міграцій

```bash
npm run build --workspace=@sim/shared
npx --workspace=backend prisma generate
npx --workspace=backend prisma migrate deploy
```

### 4. Запуск застосунку в режимі розробки

У першому терміналі запустіть бекенд-сервер:

```bash
npm run dev --workspace=backend
```

У другому терміналі запустіть фронтенд:

```bash
npm run dev --workspace=frontend
```

## Збірка та перевірка

```bash
npm run build --workspace=@sim/shared
npx --workspace=backend prisma generate
npm run build --workspace=backend
npm run build --workspace=frontend
npm test --workspaces --if-present
```
