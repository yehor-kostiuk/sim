import { randomUUID } from "crypto";
import {
  CompanyDto,
  CompanyStage,
  CompanyState,
  EmployeeDto,
  GameEventDto,
  WeeklySnapshotDto,
} from "@sim/shared";
import { DomainError } from "../../shared/domain-error";

export class Company {
  public id: string;
  public name: string;
  public stage: CompanyStage;
  public state: CompanyState;
  public balance: number;
  public reputation: number;
  public productQuality: number;
  public currentWeek: number;
  public actionsRemaining: number;
  public employees: EmployeeDto[];
  public snapshots: WeeklySnapshotDto[];
  public activeEvent: GameEventDto | null;

  constructor(data: CompanyDto) {
    this.id = data.id;
    this.name = data.name;
    this.stage = data.stage;
    this.state = data.state;
    this.balance = data.balance;
    this.reputation = data.reputation;
    this.productQuality = data.productQuality;
    this.currentWeek = data.currentWeek;
    this.actionsRemaining = data.actionsRemaining;
    this.employees = data.employees;
    this.snapshots = data.snapshots;
    this.activeEvent = data.activeEvent;
  }

  static create(name: string): Company {
    const initialBalance = 5000;
    const initialReputation = 10;
    const initialQuality = 10;

    return new Company({
      id: randomUUID(),
      name: name.trim(),
      stage: "Garage",
      state: "Active",
      balance: initialBalance,
      reputation: initialReputation,
      productQuality: initialQuality,
      currentWeek: 1,
      actionsRemaining: 3,
      employees: [],
      snapshots: [
        {
          weekNumber: 1,
          revenue: 0,
          expenses: 0,
          endingBalance: initialBalance,
          reputation: initialReputation,
          productQuality: initialQuality,
          teamSize: 0,
        },
      ],
      activeEvent: null,
    });
  }

  static rehydrate(data: CompanyDto): Company {
    return new Company({
      ...data,
      employees: [...data.employees],
      snapshots: [...data.snapshots],
      activeEvent: data.activeEvent ?? null,
    });
  }

  advanceWeek(): void {
    if (this.state !== "Active") {
      throw new DomainError(
        400,
        "GAME_OVER",
        "Гру для цієї компанії вже завершено.",
      );
    }

    if (this.activeEvent !== null) {
      throw new DomainError(
        409,
        "UNRESOLVED_EVENT",
        "Спочатку прийміть рішення щодо поточної події тижня.",
      );
    }

    const teamOutput = this.employees.reduce(
      // TODO: balance
      (sum, emp) => sum + emp.productivity * 45,
      0,
    );
    const revenue = Math.round(
      this.productQuality * 50 + this.reputation * 30 + teamOutput,
    );

    const fixedOverhead = 500;
    const salaries = this.employees.reduce((sum, emp) => sum + emp.salary, 0);
    const expenses = fixedOverhead + salaries;

    this.balance = this.balance + revenue - expenses;

    this.employees = this.employees
      .map((emp) => ({
        ...emp,
        satisfaction: (emp.satisfaction ?? 70) - 10,
      }))
      .filter((emp) => emp.satisfaction > 0);

    this.currentWeek += 1;
    this.actionsRemaining = 3;

    if (this.balance <= 0) {
      this.state = "Bankrupt";
    } else {
      this.stage = this.calculateStage(this.balance);
      if (this.stage === "Exit") {
        this.state = "Completed";
      }
    }

    this.snapshots.push({
      weekNumber: this.currentWeek,
      revenue,
      expenses,
      endingBalance: this.balance,
      reputation: this.reputation,
      productQuality: this.productQuality,
      teamSize: this.employees.length,
    });
  }

  private calculateStage(balance: number): CompanyStage {
    // TODO: balance
    if (balance >= 25000) return "Exit";
    if (balance >= 16000) return "Corporation";
    if (balance >= 10000) return "Growing Company";
    if (balance >= 6500) return "Small Startup";
    return "Garage";
  }

  toDto(): CompanyDto {
    return {
      id: this.id,
      name: this.name,
      stage: this.stage,
      state: this.state,
      balance: this.balance,
      reputation: this.reputation,
      productQuality: this.productQuality,
      currentWeek: this.currentWeek,
      actionsRemaining: this.actionsRemaining,
      employees: [...this.employees],
      snapshots: [...this.snapshots],
      activeEvent: this.activeEvent,
    };
  }
}
