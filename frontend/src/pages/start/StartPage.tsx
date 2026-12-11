import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { CompanyDto, CompanyStage } from "@sim/shared";
import { companyFacade } from "../../api/company-facade";

import styles from "./styles.module.css";

const COMPANY_STAGES: CompanyStage[] = [
  "Garage",
  "Small Startup",
  "Growing Company",
  "Corporation",
  "Exit",
];

export function StartPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<CompanyStage | "">("");
  const [companies, setCompanies] = useState<CompanyDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    companyFacade
      .getCompanies({ search, stage: stageFilter })
      .then(setCompanies)
      .catch((err: Error) => setError(err.message));
  }, [search, stageFilter]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const created = await companyFacade.createCompany({ name });
      void navigate(`/companies/${created.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не вдалося створити компанію",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1>Новий стартап</h1>

      <form onSubmit={handleSubmit} className={styles["start-form"]}>
        <input
          type="text"
          placeholder="Назва компанії (2–40 символів)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={styles["start-input"]}
        />
        <button
          type="submit"
          disabled={isLoading}
          className={styles["start-button"]}
        >
          {isLoading ? "Створення..." : "Заснувати компанію"}
        </button>
      </form>

      {error && <p className={styles["start-error"]}>{error}</p>}

      <hr className={styles["start-divider"]} />

      <h2>Збережені компанії ({companies.length})</h2>

      <div className={styles["start-form"]}>
        <input
          type="text"
          placeholder="Пошук за назвою компанії..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles["start-input"]}
        />
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value as CompanyStage | "")}
          className={styles["start-input"]}
        >
          <option value="">Усі етапи розвитку</option>
          {COMPANY_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {stage}
            </option>
          ))}
        </select>
      </div>

      {companies.length === 0 ? (
        <p className={styles["start-empty"]}>
          Компаній за вказаними параметрами не знайдено.
        </p>
      ) : (
        <ul className={styles["company-list"]}>
          {companies.map((company) => (
            <li key={company.id} className={styles["company-item"]}>
              <div>
                <strong>{company.name}</strong> — {company.stage} (Тиждень{" "}
                {company.currentWeek})
              </div>
              <Link to={`/companies/${company.id}`}>Відкрити офіс →</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
