import { randomUUID } from "crypto";
import { CompanyDto, PerformActionRequest } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { ICompanyRepository } from "../companies/company.repository";
import { EMPLOYEE_ROLES } from "./action.catalog";
import { ActionValidator } from "./action.validator";

export class ActionService {
  constructor(
    private readonly repository: ICompanyRepository,
    private readonly validator: ActionValidator,
  ) {}

  async performAction(
    companyId: string,
    dto: PerformActionRequest,
  ): Promise<CompanyDto> {
    const company = await this.repository.findById(companyId);

    if (!company) {
      throw new DomainError(
        404,
        "COMPANY_NOT_FOUND",
        "Компанію з таким ідентифікатором не знайдено.",
      );
    }

    const cost = this.validator.validateAndGetCost(company, dto);

    company.balance -= cost;
    company.actionsRemaining -= 1;

    switch (dto.type) {
      case "HIRE": {
        const config = EMPLOYEE_ROLES[dto.role!];
        const randomName =
          config.sampleNames[
            Math.floor(Math.random() * config.sampleNames.length)
          ];

        company.employees.push({
          id: randomUUID(),
          name: randomName,
          role: config.role,
          salary: config.salary,
          productivity: config.productivity,
          satisfaction: config.initialSatisfaction,
        });
        break;
      }
      case "IMPROVE_PRODUCT": {
        company.productQuality += 5;
        break;
      }
      case "MARKETING": {
        company.reputation += 5;
        break;
      }
      case "BONUS": {
        company.employees = company.employees.map((emp) => ({
          ...emp,
          satisfaction: Math.min(100, emp.satisfaction + 15),
        }));
        break;
      }
    }

    await this.repository.save(company);
    return company.toDto();
  }
}
