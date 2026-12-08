import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CompanyDto, WeeklySnapshotDto } from "@sim/shared";
import { apiRequest } from "../../api/client";
import { AppRoute } from "../../enums/app-route";
import { SnapshotChartView } from "../../components/snapshot-chart/SnapshotChartView";

import styles from "./styles.module.css";

export function AnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<CompanyDto | null>(null);
  const [snapshots, setSnapshots] = useState<WeeklySnapshotDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    Promise.all([
      apiRequest<CompanyDto>(`/api/companies/${id}`),
      apiRequest<WeeklySnapshotDto[]>(`/api/companies/${id}/snapshots`),
    ])
      .then(([companyData, snapshotData]) => {
        setCompany(companyData);
        setSnapshots(snapshotData);
      })
      .catch((err: Error) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <div>
        <p className={styles["analytics-error"]}>{error}</p>
        <Link to={AppRoute.ROOT}>← Повернутися до списку компаній</Link>
      </div>
    );
  }

  if (!company || !snapshots) {
    return <p>Завантаження аналітики...</p>;
  }

  const hasCompletedWeeks = snapshots.length > 1;

  const moneyData = snapshots.map((s) => ({
    week: s.weekNumber,
    value: s.endingBalance,
  }));

  const reputationData = snapshots.map((s) => ({
    week: s.weekNumber,
    value: s.reputation,
  }));

  const qualityData = snapshots.map((s) => ({
    week: s.weekNumber,
    value: s.productQuality,
  }));

  const teamSizeData = snapshots.map((s) => ({
    week: s.weekNumber,
    value: s.teamSize,
  }));

  return (
    <div>
      <div className={styles["analytics-header"]}>
        <h1>Аналітика: {company.name}</h1>
        <Link to={`/companies/${company.id}`}>← Повернутися до офісу</Link>
      </div>

      {!hasCompletedWeeks ? (
        <div className={styles["empty-box"]}>
          <p className={styles["empty-text"]}>
            Статистика за 1-й тиждень ще відсутня. Завершіть хоча б один ігровий
            тиждень, щоб переглянути графіки динаміки показників.
          </p>
          <Link to={`/companies/${company.id}`}>Перейти до офісу →</Link>
        </div>
      ) : (
        <div className={styles["charts-grid"]}>
          <SnapshotChartView
            title="Баланс (Money)"
            data={moneyData}
            color="#15803d"
            prefix="$"
          />
          <SnapshotChartView
            title="Репутація (Reputation)"
            data={reputationData}
            color="#2563eb"
          />
          <SnapshotChartView
            title="Якість продукту (Product Quality)"
            data={qualityData}
            color="#7c3aed"
          />
          <SnapshotChartView
            title="Розмір команди (Team Size)"
            data={teamSizeData}
            color="#d97706"
          />
        </div>
      )}
    </div>
  );
}
