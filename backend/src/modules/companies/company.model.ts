import { randomUUID } from "crypto";
import {
  CompanyDto,
  CompanyStage,
  CompanyState,
  EmployeeDto,
  GameEventDto,
  WeeklySnapshotDto,
} from "@sim/shared";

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
