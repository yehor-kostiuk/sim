import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CompanyDto } from "@sim/shared";
import { apiRequest } from "../../api/client";
import { AppRoute } from "../../enums/app-route";

import styles from "./styles.module.css";

export function GamePage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<CompanyDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    apiRequest<CompanyDto>(`/api/companies/${id}`)
      .then(setCompany)
      .catch((err: Error) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <div>
        <p className={styles["game-error"]}>{error}</p>
        <Link to={AppRoute.ROOT}>← Повернутися до списку компаній</Link>
      </div>
    );
  }

  if (!company) {
    return <p>Завантаження даних компанії...</p>;
  }

  return (
    <div>
      <div className={styles["game-header"]}>
        <h1>{company.name}</h1>
        <Link to={AppRoute.ROOT}>← Усі компанії</Link>
      </div>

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
    </div>
  );
}
