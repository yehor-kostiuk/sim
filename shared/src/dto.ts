import { ActionType, CompanyStage, CompanyState, EmployeeRole } from "./enums";

export interface EmployeeDto {
  id: string;
  name: string;
  role: EmployeeRole;
  salary: number;
  productivity: number;
  satisfaction: number;
}

export interface EventOptionDto {
  id: string;
  label: string;
  cost: number;
  description: string;
}

export interface GameEventDto {
  id: string;
  title: string;
  description: string;
  options: EventOptionDto[];
}

export interface WeeklySnapshotDto {
  weekNumber: number;
  revenue: number;
  expenses: number;
  endingBalance: number;
  reputation: number;
  productQuality: number;
  teamSize: number;
}

export interface DismissalDto {
  id: string;
  weekNumber: number;
  employeeName: string;
  role: EmployeeRole;
  reason: string;
  createdAt: string;
}

export interface CompanyDto {
  id: string;
  name: string;
  stage: CompanyStage;
  state: CompanyState;
  balance: number;
  reputation: number;
  productQuality: number;
  currentWeek: number;
  actionsRemaining: number;
  employees: EmployeeDto[];
  snapshots: WeeklySnapshotDto[];
  dismissals: DismissalDto[];
  warnings: string[];
  activeEvent: GameEventDto | null;
}

export interface CreateCompanyRequest {
  name: string;
}

export interface PerformActionRequest {
  type: ActionType;
  role?: EmployeeRole;
  employeeName?: string;
  employeeId?: string;
}

export interface ResolveEventRequest {
  optionId: string;
}
