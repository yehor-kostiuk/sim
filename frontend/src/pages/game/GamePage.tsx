import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CompanyDto } from "@sim/shared";
import { apiRequest } from "../../api/client";
import { AppRoute } from "../../enums/app-route";

import styles from "./styles.module.css";

export function GamePage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<CompanyDto | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    if (!id) return;

    apiRequest<CompanyDto>(`/api/companies/${id}`)
      .then(setCompany)
      .catch((err: Error) => setLoadError(err.message));
  }, [id]);

  const handleAdvanceWeek = async () => {
    if (!id) return;
    setActionError(null);
    setIsSimulating(true);

    try {
      const updated = await apiRequest<CompanyDto>(
        `/api/companies/${id}/advance-week`,
        {
          method: "POST",
        },
      );
      setCompany(updated);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Не вдалося завершити тиждень",
      );
    } finally {
      setIsSimulating(false);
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

  console.log(company)

  const isGameOver = company.state !== "Active";
  const bannerVariantClass =
    company.state === "Completed"
      ? styles["game-banner-completed"]
      : styles["game-banner-bankrupt"];

  return (
    <div>
      <div className={styles["game-header"]}>
        <h1>{company.name}</h1>
        <Link to={AppRoute.ROOT}>← Усі компанії</Link>
      </div>

      {actionError && <p className={styles["game-error"]}>{actionError}</p>}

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

      <div className={styles["game-actions"]}>
        <button
          type="button"
          onClick={handleAdvanceWeek}
          disabled={isSimulating || isGameOver}
          className={styles["advance-button"]}
        >
          {isSimulating
            ? "Розрахунок..."
            : `Завершити тиждень ${company.currentWeek} →`}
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
