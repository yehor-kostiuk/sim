import { PerformActionRequest } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { Company } from "../companies/company.model";
import { ACTION_CONFIG, EMPLOYEE_ROLES } from "./action.catalog";

export class ActionValidator {
  validateAndGetCost(company: Company, dto: PerformActionRequest): number {
    if (company.state !== "Active") {
      throw new DomainError(
        400,
        "GAME_OVER",
        "Гру для цієї компанії вже завершено.",
      );
    }

    if (company.activeEvent !== null) {
      throw new DomainError(
        409,
        "UNRESOLVED_EVENT",
        "Спочатку прийміть рішення щодо поточної випадкової події.",
      );
    }

    // Альтернативний потік А1: вичерпано ліміт дій тижня
    if (company.actionsRemaining <= 0) {
      throw new DomainError(
        400,
        "NO_ACTIONS_LEFT",
        "Ліміт управлінських дій на цей тиждень вичерпано (0/3).",
      );
    }

    let cost = 0;

    if (dto?.type === "HIRE") {
      if (!dto.role || !(dto.role in EMPLOYEE_ROLES)) {
        throw new DomainError(
          400,
          "INVALID_REQUEST",
          "Вкажіть коректну посаду працівника для найму.",
        );
      }
      cost = EMPLOYEE_ROLES[dto.role].hireCost;
    } else if (dto?.type && dto.type in ACTION_CONFIG) {
      if (dto.type === "BONUS" && company.employees.length === 0) {
        throw new DomainError(
          400,
          "INVALID_REQUEST",
          "Неможливо виплатити бонус: у команді ще немає працівників.",
        );
      }
      cost = ACTION_CONFIG[dto.type].cost;
    } else {
      throw new DomainError(
        400,
        "INVALID_REQUEST",
        "Невідомий тип управлінської дії.",
      );
    }

    // Альтернативний потік А2: недостатньо коштів на балансі
    if (company.balance < cost) {
      throw new DomainError(
        400,
        "INSUFFICIENT_FUNDS",
        `Недостатньо коштів на балансі (потрібно $${cost}, доступно $${company.balance}).`,
      );
    }

    return cost;
  }
}
