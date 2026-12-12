# Deployment Diagram — Startup Simulator (`v2.1.0`)

```mermaid
flowchart TB
    subgraph Host["«device» Комп'ютер користувача / Тестовий стенд (Node.js >= 22)"]
        direction TB

        subgraph ClientEnv["«executionEnvironment» Середовище клієнта: Vite Preview Server (:5173)"]
            FE["«artifact» frontend/dist/<br/>(index.html, JS/CSS бандл)"]
            ViteCfg["«artifact» frontend/vite.config.ts<br/>(proxy /api -> :3001)"]
            FE -. "використовує проксі" .-> ViteCfg
        end

        subgraph ServerEnv["«executionEnvironment» Середовище сервера: Node.js / Express API (:3001)"]
            BE["«artifact» backend/dist/<br/>(index.js, app.js)"]
            Shared["«artifact» shared/dist/<br/>(@sim/shared DTO та типи)"]
            PrismaFiles["«artifact» backend/prisma/<br/>(schema.prisma, migrations/)"]
            EnvFile["«artifact» backend/.env<br/>(PORT=3001, STORAGE_MODE=prisma, DATABASE_URL)"]

            BE -. "імпортує" .-> Shared
            BE -. "читає конфіг" .-> EnvFile
            BE -. "застосовує міграції" .-> PrismaFiles
        end

        subgraph DbEnv["«executionEnvironment» СУБД: PostgreSQL >= 15 (:5432)"]
            DB[("«database» БД: sim_lr10_test<br/>(companies, employees,<br/>weekly_snapshots, dismissals)")]
        end

        ClientEnv -- "HTTP / REST JSON<br/>(/api -> http://localhost:3001/api)" --> ServerEnv
        ServerEnv -- "TCP / Prisma Client<br/>(localhost:5432)" --> DB
    end
```
