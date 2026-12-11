import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type {
  CompanyDto,
  EmployeeRole,
  PerformActionRequest,
  ResolveEventRequest,
} from "@sim/shared";
import { companyFacade } from "../../api/company-facade";
import { AppRoute } from "../../enums/app-route";
import { EventModal } from "../../components/event-modal/EventModal";

import styles from "./styles.module.css";

const HIRE_OPTIONS: {
  role: EmployeeRole;
  label: string;
  cost: number;
  salary: number;
  productivity: number;
}[] = [
  {
    role: "Developer",
    label: "Developer",
    cost: 1000,
    salary: 600,
    productivity: 20,
  },
  {
    role: "Designer",
    label: "Designer",
    cost: 800,
    salary: 500,
    productivity: 15,
  },
  {
    role: "Marketer",
    label: "Marketer",
    cost: 800,
    salary: 500,
    productivity: 14,
  },
  {
    role: "Manager",
    label: "Manager",
    cost: 900,
    salary: 550,
    productivity: 16,
  },
];

export function GamePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [company, setCompany] = useState<CompanyDto | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [eventError, setEventError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!id) return;

    companyFacade
      .getCompanyById(id)
      .then(setCompany)
      .catch((err: Error) => setLoadError(err.message));
  }, [id]);

  const handleAction = async (payload: PerformActionRequest) => {
    if (!id) return;
    setActionError(null);
    setIsBusy(true);

    try {
      const updated = await companyFacade.performAction(id, payload);
      setCompany(updated);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Не вдалося виконати дію",
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleAdvanceWeek = async () => {
    if (!id) return;
    setActionError(null);
    setIsBusy(true);

    try {
      const updated = await companyFacade.advanceWeek(id);
      setCompany(updated);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Не вдалося завершити тиждень",
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleResolveEvent = async (optionId: string) => {
    if (!id) return;
    setEventError(null);
    setIsBusy(true);

    try {
      const payload: ResolveEventRequest = { optionId };
      const updated = await companyFacade.resolveEvent(id, payload);
      setCompany(updated);
    } catch (err) {
      setEventError(
        err instanceof Error ? err.message : "Не вдалося обробити подію",
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteCompany = async () => {
    if (!id || !company) return;
    setActionError(null);
    setIsBusy(true);

    try {
      await companyFacade.deleteCompany(id);
      void navigate(AppRoute.ROOT);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Не вдалося видалити компанію",
      );
      setIsBusy(false);
    }
  };

  const handleDismissEmployee = async (employeeId: string) => {
    if (!id) return;
    setActionError(null);
    setIsBusy(true);

    try {
      const updated = await companyFacade.dismissEmployee(id, employeeId);
      setCompany(updated);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Не вдалося звільнити працівника",
      );
    } finally {
      setIsBusy(false);
    }
  };

  if (loadError) {
    return (
      <div>
        <p className={styles["game-error"]}>{loadError}</p>
        <Link to={AppRoute.ROOT}>← Повернутися до списку компаній</Link>
      </div>
    );
  }

  if (!company) {
    return <p>Завантаження даних компанії...</p>;
  }

  const isGameOver = company.state !== "Active";
  const isBlocked = isGameOver || company.activeEvent !== null;
  const bannerVariantClass =
    company.state === "Completed"
      ? styles["game-banner-completed"]
      : styles["game-banner-bankrupt"];

  return (
    <div>
      <div className={styles["game-header"]}>
        <h1>{company.name}</h1>
        <div className={styles["header-links"]}>
          <Link
            to={`/companies/${company.id}/analytics`}
            className={`${styles["nav-button"]} ${styles["analytics-button"]}`}
          >
            Аналітика компанії →
          </Link>
          <Link to={AppRoute.ROOT} className={styles["nav-button"]}>
            ← Усі компанії
          </Link>
          <button
            type="button"
            disabled={isBusy || company.activeEvent !== null}
            onClick={handleDeleteCompany}
            className={styles["delete-button"]}
          >
            Видалити компанію
          </button>
        </div>
      </div>

      {company.activeEvent && (
        <EventModal
          event={company.activeEvent}
          weekNumber={company.currentWeek}
          error={eventError}
          isBusy={isBusy}
          onSelectOption={handleResolveEvent}
        />
      )}

      {actionError && <p className={styles["game-error"]}>{actionError}</p>}

      {company.warnings.length > 0 && (
        <div className={styles["warning-banner"]}>
          <strong>Попередження щодо персоналу:</strong>
          <ul style={{ margin: "6px 0 0 18px", padding: 0 }}>
            {company.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {isGameOver && (
        <div className={`${styles["game-banner"]} ${bannerVariantClass}`}>
          <strong>
            {company.state === "Completed"
              ? "Вітаємо! Ви досягли етапу Exit і успішно завершили гру."
              : "Банкрутство! Баланс компанії впав нижче нуля."}
          </strong>
        </div>
      )}

      <div className={styles["stats-grid"]}>
        <div className={styles["stat-card"]}>
          <div className={styles["stat-label"]}>Етап / Статус</div>
          <strong>
            {company.stage} ({company.state})
          </strong>
        </div>
        <div className={styles["stat-card"]}>
          <div className={styles["stat-label"]}>Баланс</div>
          <strong>${company.balance}</strong>
        </div>
        <div className={styles["stat-card"]}>
          <div className={styles["stat-label"]}>Тиждень / Дії</div>
          <strong>
            Тиждень {company.currentWeek} (дій: {company.actionsRemaining}/3)
          </strong>
        </div>
        <div className={styles["stat-card"]}>
          <div className={styles["stat-label"]}>Якість / Репутація</div>
          <strong>
            {company.productQuality} / {company.reputation}
          </strong>
        </div>
      </div>

      <div className={styles["section-block"]}>
        <h2 className={styles["section-title"]}>
          Управлінські дії тижня (залишилось: {company.actionsRemaining}/3)
        </h2>

        <div className={styles["actions-grid"]}>
          <button
            type="button"
            disabled={isBusy || isBlocked}
            onClick={() => handleAction({ type: "IMPROVE_PRODUCT" })}
            className={styles["action-button"]}
          >
            <strong>Покращити продукт</strong>
            <span className={styles["action-meta"]}>
              Вартість: $800 | +5 Якість
            </span>
          </button>

          <button
            type="button"
            disabled={isBusy || isBlocked}
            onClick={() => handleAction({ type: "MARKETING" })}
            className={styles["action-button"]}
          >
            <strong>Запустити рекламу</strong>
            <span className={styles["action-meta"]}>
              Вартість: $700 | +5 Репутація
            </span>
          </button>

          <button
            type="button"
            disabled={isBusy || isBlocked}
            onClick={() => handleAction({ type: "BONUS" })}
            className={styles["action-button"]}
          >
            <strong>Виплатити бонус</strong>
            <span className={styles["action-meta"]}>
              Вартість: $400 | +15 Задоволеність
            </span>
          </button>
        </div>

        <h3 className={styles["section-title"]}>Найм працівника</h3>
        <div className={styles["hire-grid"]}>
          {HIRE_OPTIONS.map((item) => (
            <button
              key={item.role}
              type="button"
              disabled={isBusy || isBlocked}
              onClick={() => handleAction({ type: "HIRE", role: item.role })}
              className={styles["action-button"]}
            >
              <strong>{item.label}</strong>
              <span className={styles["action-meta"]}>
                Найм: ${item.cost} | ЗП: ${item.salary}/тиж
              </span>
              <span className={styles["action-meta"]}>
                Продуктивність: +{item.productivity}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles["section-block"]}>
        <h2 className={styles["section-title"]}>
          Команда компанії ({company.employees.length})
        </h2>
        {company.employees.length === 0 ? (
          <p className={styles["empty-text"]}>
            У штаті поки немає працівників. Найміть першого спеціаліста вище.
          </p>
        ) : (
          <ul className={styles["team-list"]}>
            {company.employees.map((emp) => (
              <li key={emp.id} className={styles["team-item"]}>
                <div>
                  <div>
                    <strong>{emp.name}</strong> — {emp.role}
                  </div>
                  <div className={styles["action-meta"]}>
                    ЗП: ${emp.salary}/тиж | Продуктивність: {emp.productivity} |
                    Задоволеність: {emp.satisfaction}%
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isBusy || isBlocked}
                  onClick={() => handleDismissEmployee(emp.id)}
                  className={styles["delete-button"]}
                >
                  Звільнити
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {company.dismissals.length > 0 && (
        <div className={styles["section-block"]}>
          <h2 className={styles["section-title"]}>
            Сповіщення про звільнення ({company.dismissals.length})
          </h2>
          <ul className={styles["team-list"]}>
            {company.dismissals.map((item) => (
              <li
                key={item.id}
                className={styles["team-item"]}
                style={{ borderColor: "#fca5a5", backgroundColor: "#fef2f2" }}
              >
                <div>
                  <strong>
                    Тиждень #{item.weekNumber}: {item.employeeName} ({item.role}
                    )
                  </strong>{" "}
                  — залишив(ла) компанію
                </div>
                <div className={styles["action-meta"]}>{item.reason}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles["game-actions"]}>
        <button
          type="button"
          onClick={handleAdvanceWeek}
          disabled={isBusy || isBlocked}
          className={styles["advance-button"]}
        >
          {isBusy ? "Обробка..." : `Завершити тиждень ${company.currentWeek} →`}
        </button>
      </div>

      <h2>Історія тижнів</h2>
      <table className={styles["history-table"]}>
        <thead>
          <tr className={styles["history-head-row"]}>
            <th className={styles["history-cell"]}>Тиждень</th>
            <th className={styles["history-cell"]}>Дохід</th>
            <th className={styles["history-cell"]}>Витрати</th>
            <th className={styles["history-cell"]}>Баланс</th>
            <th className={styles["history-cell"]}>Якість</th>
            <th className={styles["history-cell"]}>Репутація</th>
          </tr>
        </thead>
        <tbody>
          {[...company.snapshots].reverse().map((snap) => (
            <tr key={snap.weekNumber} className={styles["history-row"]}>
              <td className={styles["history-cell"]}>#{snap.weekNumber}</td>
              <td className={styles["history-revenue"]}>+${snap.revenue}</td>
              <td className={styles["history-expenses"]}>-${snap.expenses}</td>
              <td className={styles["history-cell"]}>
                <strong>${snap.endingBalance}</strong>
              </td>
              <td className={styles["history-cell"]}>{snap.productQuality}</td>
              <td className={styles["history-cell"]}>{snap.reputation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
