# Проєктна документація та моделі системи — Startup Simulator v1.0

## 1. Загальна архітектура рішення

Вебзастосунок **Startup Simulator v1.0** побудовано за клієнт-серверною архітектурою з чітким відокремленням ігрової економічної моделі від візуального інтерфейсу:

- **Клієнтська частина (Frontend):** односторінковий вебзастосунок (SPA), що відповідає за рендеринг 2D-сцени офісу відповідно до поточної стадії розвитку компанії, відображення панелі характеристик (`Money`, `Team`, `Product`, `Reputation`), модальних вікон подій, банерів попереджень і звільнень та графіків аналітики.
- **Серверна частина та ігрове ядро (Backend / Domain Engine):** реалізує бізнес-логіку покрокового тижневого циклу з чітким розподілом відповідальностей між обробниками HTTP-запитів (`Controller`), прикладними службами (`Service`) та ізольованими предметними правилами (`ActionValidator`, `EmployeeRetentionRule`, `CompanyFilterRule`, `EventEngine`).
- **Рівень збереження даних (Persistence):** забезпечує збереження стану компанії, складу команди, тижневих знімків та історії звільнень у реляційній базі даних PostgreSQL через транзакційний репозиторій `PrismaCompanyRepository`.

---

## 2. Модель варіантів використання (Use Case Model)

Діаграма визначає межі системи `Startup Simulator v1.0` та 5 основних сценаріїв взаємодії актора **Гравець** із системою:

![Use Case Diagram](./images/use-case.drawio.svg)

Детальні покрокові специфікації наведено у файлі [`use-cases.md`](use-cases.md), а алгоритми виконання кожного сценарію оформлено у вигляді Activity Diagrams:

- [`activity-UC-01.md`](../model/activity-UC-01.md) — створення компанії та завантаження прогресу;
- [`activity-UC-02.md`](../model/activity-UC-02.md) — виконання управлінської дії тижня;
- [`activity-UC-03.md`](../model/activity-UC-03.md) — завершення ігрового тижня;
- [`activity-UC-04.md`](../model/activity-UC-04.md) — обробка випадкової події;
- [`activity-UC-05.md`](../model/activity-UC-05.md) — перегляд тижневої аналітики компанії.

---

## 3. Модель предметної області (Class Diagram)

Діаграма класів фіксує структуру даних гри без прив’язки до конкретних фреймворків:

![Class Diagram](./images/class-diagram.drawio.svg)

### Призначення ключових сутностей

- **`User`** (`id`, `username`, `email`) — обліковий запис гравця, який може володіти однією або кількома збереженими компаніями (`login()`, `startNewGame()`).
- **`Company`** (`id`, `name`, `balance = 5000`, `reputation`, `productQuality`, `currentWeek = 1`, `actionsRemaining = 3`, `state`, `warnings`) — центральна сутність стартапу, що керує балансом, наймом персоналу та переходом між тижнями (`advanceWeek()`, `toDto()`).
- **`CompanyState`** (`«enumeration»`) — перелік можливих станів ігрової сесії: `Active`, `Bankrupt`, `Completed`.
- **`Employee`** (`id`, `name`, `role`, `salary`, `productivity`, `satisfaction`) — працівник одного з 4 типів посад; впливає на продуктивність і витрати компанії, а при падінні `satisfaction <= 0` автоматично звільняється за правилом `EmployeeRetentionRule`.
- **`WeeklySnapshot`** (`id`, `weekNumber`, `revenue`, `expenses`, `endingBalance`, `reputation`, `productQuality`, `teamSize`) — агрегований знімок показників наприкінці кожного тижня для побудови графіків аналітики; реалізує інтерфейс `IReportable` (`generateReport()`).
- **`DismissalRecord`** (`id`, `companyId`, `weekNumber`, `employeeName`, `role`, `reason`, `createdAt`) — запис про автоматичне звільнення працівника наприкінці тижня при зниженні `satisfaction <= 0` (композиція `1 .. 0..*` із `CompanyRecord`, `onDelete: Cascade`).
- **`GameEvent`** (`id`, `title`, `description`, `financialImpact`, `reputationImpact`, `productImpact`, `weekNumber`) — випадкова подія тижня, що змінює параметри компанії залежно від рішення гравця (`applyEffect()`).

---

## 4. Модель життєвого циклу компанії (State Machine Diagram)

Діаграма станів описує допустимі переходи головного об’єкта `Company` протягом ігрової сесії:

![Company State Machine](./images/state-machine.drawio.svg)

1. **`Active`:** початковий стан після створення компанії (`Garage`, `$5 000`, тиждень 1). Поки після завершення тижня виконується умова `баланс > 0 && не фінал`, компанія залишається в стані `Active` і поступово проходить стадії розвитку (`Garage` → `Small Startup` → `Growing Company` → `Corporation`).
2. **`Bankrupt`:** термінальний стан поразки, у який компанія переходить при завершенні тижня з умовою `баланс <= 0`. Усі подальші ігрові дії блокуються.
3. **`Completed`:** термінальний стан перемоги, у який компанія переходить після досягнення умов фінальної стадії `Stage 5: Exit`.

---

## 5. Діаграма послідовності завершення ігрового тижня (Sequence Diagram — UC-03)

Діаграма відображає фактичну взаємодію клієнта, контролера, прикладної служби, предметної моделі, правила утримання персоналу та транзакційного репозиторію під час виконання сценарію `UC-03` («Завершити ігровий тиждень»):

```mermaid
sequenceDiagram
    actor Player as Гравець
    participant Client as GamePage (Frontend)
    participant Controller as CompanyController
    participant Service as CompanyService
    participant Domain as Company
    participant Rule as EmployeeRetentionRule
    participant Repo as PrismaCompanyRepository
    participant DB as PostgreSQL

    Player->>Client: Натискає «Завершити тиждень»
    Client->>Controller: POST /api/companies/:id/advance-week
    Controller->>Service: advanceWeek(id)
    Service->>Repo: findById(id)
    Repo->>DB: SELECT companies, employees, snapshots, dismissals
    DB-->>Repo: CompanyRecord + зв'язані записи
    Repo-->>Service: Company

    Service->>Domain: advanceWeek(retentionRule)
    alt Гра завершена або є невирішена подія тижня
        Domain-->>Controller: throw DomainError (400 / 409)
        Controller-->>Client: 400 / 409 (ApiError)
        Client-->>Player: Повідомлення про відмову
    else Перехід дозволено
        Domain->>Rule: evaluate(employees)
        Rule-->>Domain: RetentionEvaluationResult (retained, dismissed, warnings)
        Domain->>Domain: Оновити баланс, тиждень, знімок і записи звільнень
        Service->>Repo: save(company)
        Repo->>DB: BEGIN TRANSACTION
        Repo->>DB: UPSERT companies + SYNC employees, weekly_snapshots, dismissals
        Repo->>DB: COMMIT
        DB-->>Repo: OK
        Repo-->>Service: Company
        Service-->>Controller: CompanyDto (з warnings та dismissals)
        Controller-->>Client: 200 OK (CompanyDto)
        Client-->>Player: Оновлює статистику, банер попередження та список звільнень
    end
```
