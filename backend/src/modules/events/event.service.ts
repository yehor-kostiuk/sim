import { CompanyDto } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { ICompanyRepository } from "../companies/company.repository";
import { EventEngine } from "./event.engine";

export class EventService {
  constructor(
    private readonly repository: ICompanyRepository,
    private readonly engine: EventEngine,
  ) {}

  async resolveEvent(companyId: string, optionId: string): Promise<CompanyDto> {
    const company = await this.repository.findById(companyId);

    if (!company) {
      throw new DomainError(
        404,
        "COMPANY_NOT_FOUND",
        "Компанію з таким ідентифікатором не знайдено.",
      );
    }

    this.engine.resolveEvent(company, optionId);
    await this.repository.save(company);

    return company.toDto();
  }
}
