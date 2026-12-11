import { describe, expect, it } from "vitest";
import { EventEngine } from "../events/event.engine";
import { CompanyFilterRule } from "./company-filter.rule";
import { Company } from "./company.model";
import { InMemoryCompanyRepository } from "./company.repository";
import { CompanyService } from "./company.service";
import { EmployeeRetentionRule } from "./employee-retention.rule";

describe("CompanyService — інтеграція правил та збереження", () => {
  it("зберігає звільнених працівників, попередження та тижневий знімок при advanceWeek", async () => {
    const repo = new InMemoryCompanyRepository();
    const service = new CompanyService(
      repo,
      new EventEngine(),
      new EmployeeRetentionRule(),
      new CompanyFilterRule(),
    );

    const company = Company.create("Retention Lab");
    company.employees.push(
      {
        id: "emp-dismiss",
        name: "Олексій",
        role: "Developer",
        salary: 600,
        productivity: 20,
        satisfaction: 10,
      },
      {
        id: "emp-risk",
        name: "Ірина",
        role: "Designer",
        salary: 500,
        productivity: 15,
        satisfaction: 25,
      },
    );
    await repo.save(company);

    const updated = await service.advanceWeek(company.id);

    expect(updated.currentWeek).toBe(2);
    expect(updated.employees).toHaveLength(1);
    expect(updated.employees[0].name).toBe("Ірина");
    expect(updated.dismissals).toHaveLength(1);
    expect(updated.dismissals[0].employeeName).toBe("Олексій");
    expect(updated.warnings).toHaveLength(1);
    expect(updated.warnings[0]).toContain("Ірина");
    expect(updated.snapshots).toHaveLength(2);
  });

  it("не залишає часткових змін, якщо репозиторій кидає помилку збереження", async () => {
    const baseRepo = new InMemoryCompanyRepository();
    const company = Company.create("Rollback Test");
    company.employees.push({
      id: "emp-1",
      name: "Максим",
      role: "Manager",
      salary: 550,
      productivity: 16,
      satisfaction: 10,
    });
    await baseRepo.save(company);

    const failingRepo = {
      findAll: () => baseRepo.findAll(),
      findById: (id: string) => baseRepo.findById(id),
      delete: (id: string) => baseRepo.delete(id),
      save: async () => {
        throw new Error("Simulated DB constraint failure on dismissals");
      },
    };

    const service = new CompanyService(
      failingRepo,
      new EventEngine(),
      new EmployeeRetentionRule(),
      new CompanyFilterRule(),
    );

    await expect(service.advanceWeek(company.id)).rejects.toThrow(
      "Simulated DB constraint failure",
    );

    const stored = await baseRepo.findById(company.id);
    expect(stored?.currentWeek).toBe(1);
    expect(stored?.dismissals).toHaveLength(0);
    expect(stored?.snapshots).toHaveLength(1);
  });

  it("звільняє працівника за рішенням керівника та зберігає запис у репозиторії", async () => {
    const repo = new InMemoryCompanyRepository();
    const service = new CompanyService(
      repo,
      new EventEngine(),
      new EmployeeRetentionRule(),
      new CompanyFilterRule(),
    );

    const company = Company.create("HR Action Lab");
    company.employees.push({
      id: "emp-fire",
      name: "Дмитро",
      role: "Marketer",
      salary: 500,
      productivity: 14,
      satisfaction: 65,
    });
    await repo.save(company);

    const updated = await service.dismissEmployee(company.id, "emp-fire");

    expect(updated.employees).toHaveLength(0);
    expect(updated.dismissals).toHaveLength(1);
    expect(updated.dismissals[0].employeeName).toBe("Дмитро");
    expect(updated.dismissals[0].reason).toBe(
      "Звільнено за рішенням керівника",
    );

    const persisted = await repo.findById(company.id);
    expect(persisted?.employees).toHaveLength(0);
    expect(persisted?.dismissals).toHaveLength(1);
  });

  it("очищає попередження звільненого працівника під час збереження в репозиторії", async () => {
    const repo = new InMemoryCompanyRepository();
    const service = new CompanyService(
      repo,
      new EventEngine(),
      new EmployeeRetentionRule(),
      new CompanyFilterRule(),
    );

    const base = Company.create("Warning Repo Startup");
    const companyWithWarning = Company.rehydrate({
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
    await repo.save(companyWithWarning);

    await service.dismissEmployee(companyWithWarning.id, "emp-1");

    const persisted = await repo.findById(companyWithWarning.id);
    expect(persisted?.warnings).toEqual([]);
  });
});