import { describe, expect, it } from "vitest";
import { EmployeeDto } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { EmployeeRetentionRule } from "./employee-retention.rule";

function makeEmployee(overrides: Partial<EmployeeDto> = {}): EmployeeDto {
  return {
    id: "emp-1",
    name: "Олексій",
    role: "Developer",
    salary: 600,
    productivity: 20,
    satisfaction: 70,
    ...overrides,
  };
}

describe("EmployeeRetentionRule", () => {
  const rule = new EmployeeRetentionRule();

  it("зменшує задоволеність на 10 і залишає працівника у штаті за звичайних умов", () => {
    const result = rule.evaluate([makeEmployee({ satisfaction: 70 })]);

    expect(result.retained).toHaveLength(1);
    expect(result.retained[0].satisfaction).toBe(60);
    expect(result.dismissed).toHaveLength(0);
    expect(result.warnings).toHaveLength(0);
  });

  it("генерує попередження про ризик звільнення на граничному значенні 30% -> 20%", () => {
    const result = rule.evaluate([
      makeEmployee({ name: "Ірина", role: "Designer", satisfaction: 30 }),
    ]);

    expect(result.retained).toHaveLength(1);
    expect(result.retained[0].satisfaction).toBe(20);
    expect(result.dismissed).toHaveLength(0);
    expect(result.warnings).toEqual([
      "Ризик звільнення: задоволеність Ірина (Designer) знизилась до 20%.",
    ]);
  });

  it("не генерує попередження на сусідньому значенні 31% -> 21%", () => {
    const result = rule.evaluate([makeEmployee({ satisfaction: 31 })]);

    expect(result.retained).toHaveLength(1);
    expect(result.retained[0].satisfaction).toBe(21);
    expect(result.warnings).toHaveLength(0);
  });

  it("звільняє працівника на граничному значенні 10% -> 0% без попередження", () => {
    const result = rule.evaluate([
      makeEmployee({ name: "Максим", satisfaction: 10 }),
    ]);

    expect(result.retained).toHaveLength(0);
    expect(result.dismissed).toHaveLength(1);
    expect(result.dismissed[0].name).toBe("Максим");
    expect(result.dismissed[0].satisfaction).toBe(0);
    expect(result.warnings).toHaveLength(0);
  });

  it("залишає працівника на сусідньому значенні 11% -> 1% із попередженням", () => {
    const result = rule.evaluate([makeEmployee({ satisfaction: 11 })]);

    expect(result.retained).toHaveLength(1);
    expect(result.retained[0].satisfaction).toBe(1);
    expect(result.dismissed).toHaveLength(0);
    expect(result.warnings).toHaveLength(1);
  });

  it("відхиляє розрахунок з DomainError при некоректній задоволеності (< 0 або > 100)", () => {
    expect(() =>
      rule.evaluate([makeEmployee({ satisfaction: -5 })]),
    ).toThrowError(DomainError);

    expect(() =>
      rule.evaluate([makeEmployee({ satisfaction: 105 })]),
    ).toThrowError(DomainError);
  });
});