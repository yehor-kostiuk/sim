import { describe, expect, it } from "vitest";
import { DomainError } from "../../shared/domain-error";
import { Company } from "./company.model";

describe("Company.dismissEmployee", () => {
  it("видаляє працівника зі штату та додає запис у dismissals", () => {
    const company = Company.create("Manual Dismiss Inc");
    company.employees.push({
      id: "emp-10",
      name: "Тарас",
      role: "Developer",
      salary: 600,
      productivity: 20,
      satisfaction: 80,
    });

    company.dismissEmployee("emp-10");

    expect(company.employees).toHaveLength(0);
    expect(company.dismissals).toHaveLength(1);
    expect(company.dismissals[0]).toMatchObject({
      weekNumber: 1,
      employeeName: "Тарас",
      role: "Developer",
      reason: "Звільнено за рішенням керівника",
    });
  });

  it("кидає DomainError (404), якщо працівника не існує", () => {
    const company = Company.create("Not Found Test");

    expect(() => company.dismissEmployee("unknown-id")).toThrowError(
      DomainError,
    );
  });

  it("кидає DomainError (409), якщо є невирішена подія тижня", () => {
    const company = Company.create("Event Block Test");
    company.employees.push({
      id: "emp-1",
      name: "Олена",
      role: "Designer",
      salary: 500,
      productivity: 15,
      satisfaction: 70,
    });
    company.activeEvent = {
      id: "ev-1",
      title: "Перевірка",
      description: "Опис",
      options: [],
    };

    expect(() => company.dismissEmployee("emp-1")).toThrowError(DomainError);
  });

  it("кидає DomainError (400), якщо гру вже завершено", () => {
    const company = Company.create("Game Over Test");
    company.state = "Bankrupt";

    expect(() => company.dismissEmployee("emp-1")).toThrowError(DomainError);
  });
});

describe("Company.dismissEmployee — очищення попереджень (регресія #18)", () => {
  it("видаляє попередження про звільненого працівника з масиву warnings", () => {
    const base = Company.create("Warning Cleanup Startup");
    const company = Company.rehydrate({
      ...base.toDto(),
      employees: [
        {
          id: "emp-1",
          name: "Олена Коваль",
          role: "Developer",
          salary: 600,
          productivity: 20,
          satisfaction: 15,
        },
      ],
      warnings: [
        "Увага: працівник Олена Коваль має низьку задоволеність (15%).",
      ],
    });

    company.dismissEmployee("emp-1");

    expect(company.employees).toHaveLength(0);
    expect(company.dismissals).toHaveLength(1);
    expect(company.warnings).toEqual([]);
  });
});