import { EmployeeDto } from "@sim/shared";

export interface RetentionEvaluationResult {
  retained: EmployeeDto[];
  dismissed: EmployeeDto[];
  warnings: string[];
}

export class EmployeeRetentionRule {
  static readonly WEEKLY_SATISFACTION_DECAY = 10;

  evaluate(employees: EmployeeDto[]): RetentionEvaluationResult {
    const retained: EmployeeDto[] = [];
    const dismissed: EmployeeDto[] = [];
    const warnings: string[] = [];

    for (const emp of employees) {
      const currentSatisfaction = emp.satisfaction ?? 70;
      const updatedSatisfaction =
        currentSatisfaction - EmployeeRetentionRule.WEEKLY_SATISFACTION_DECAY;

      const updatedEmployee: EmployeeDto = {
        ...emp,
        satisfaction: updatedSatisfaction,
      };

      if (updatedSatisfaction <= 0) {
        dismissed.push(updatedEmployee);
      } else {
        retained.push(updatedEmployee);
      }
    }

    return { retained, dismissed, warnings };
  }
}