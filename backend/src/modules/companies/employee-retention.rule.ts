import { EmployeeDto } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";

export interface RetentionEvaluationResult {
  retained: EmployeeDto[];
  dismissed: EmployeeDto[];
  warnings: string[];
}

export class EmployeeRetentionRule {
  static readonly WEEKLY_SATISFACTION_DECAY = 10;
  static readonly RISK_WARNING_THRESHOLD = 20;

  evaluate(employees: EmployeeDto[]): RetentionEvaluationResult {
    const retained: EmployeeDto[] = [];
    const dismissed: EmployeeDto[] = [];
    const warnings: string[] = [];

    for (const emp of employees) {
      const currentSatisfaction = emp.satisfaction ?? 70;

      if (currentSatisfaction < 0 || currentSatisfaction > 100) {
        throw new DomainError(
          400,
          "INVALID_REQUEST",
          `Некоректне значення задоволеності працівника ${emp.name}: ${currentSatisfaction}%.`,
        );
      }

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

        if (
          updatedSatisfaction <= EmployeeRetentionRule.RISK_WARNING_THRESHOLD
        ) {
          warnings.push(
            `Ризик звільнення: задоволеність ${emp.name} (${emp.role}) знизилась до ${updatedSatisfaction}%.`,
          );
        }
      }
    }

    return { retained, dismissed, warnings };
  }
}