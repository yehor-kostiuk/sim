import { ActionType, EmployeeRole } from "@sim/shared";

export interface RoleConfig {
  role: EmployeeRole;
  title: string;
  hireCost: number;
  salary: number;
  productivity: number;
  initialSatisfaction: number;
  sampleNames: string[];
}

export const EMPLOYEE_ROLES: Record<EmployeeRole, RoleConfig> = {
  Developer: {
    role: "Developer",
    title: "Розробник (Developer)",
    hireCost: 1000,
    salary: 600,
    productivity: 20,
    initialSatisfaction: 70,
    sampleNames: ["Олексій", "Максим", "Ірина", "Дмитро", "Тарас"],
  },
  Designer: {
    role: "Designer",
    title: "Дизайнер (Designer)",
    hireCost: 800,
    salary: 500,
    productivity: 15,
    initialSatisfaction: 75,
    sampleNames: ["Анна", "Софія", "Марія", "Катерина", "Олена"],
  },
  Marketer: {
    role: "Marketer",
    title: "Маркетолог (Marketer)",
    hireCost: 800,
    salary: 500,
    productivity: 14,
    initialSatisfaction: 70,
    sampleNames: ["Артем", "Вікторія", "Богдан", "Юлія", "Денис"],
  },
  Manager: {
    role: "Manager",
    title: "Менеджер (Manager)",
    hireCost: 900,
    salary: 550,
    productivity: 16,
    initialSatisfaction: 80,
    sampleNames: ["Наталія", "Роман", "Оксана", "Андрій", "Світлана"],
  },
};

export const ACTION_CONFIG: Record<
  Exclude<ActionType, "HIRE">,
  { cost: number }
> = {
  IMPROVE_PRODUCT: { cost: 800 },
  MARKETING: { cost: 700 },
  BONUS: { cost: 400 },
};
