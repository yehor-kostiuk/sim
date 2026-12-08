import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { CompanyDto, CreateCompanyRequest } from "@sim/shared";
import { apiRequest } from "../../api/client";

import styles from "./styles.module.css";

export function StartPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [companies, setCompanies] = useState<CompanyDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    apiRequest<CompanyDto[]>("/api/companies")
      .then(setCompanies)
      .catch((err: Error) => setError(err.message));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const payload: CreateCompanyRequest = { name };
      const created = await apiRequest<CompanyDto>("/api/companies", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      navigate(`/companies/${created.id}`);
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

      <h2>Активні компанії в пам’яті ({companies.length})</h2>
      {companies.length === 0 ? (
        <p className={styles["start-empty"]}>
          Поки немає жодної компанії. Створіть першу вище.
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
