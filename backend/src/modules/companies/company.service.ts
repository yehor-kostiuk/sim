import {
  CompanyDto,
  CreateCompanyRequest,
  WeeklySnapshotDto,
} from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { EventEngine } from "../events/event.engine";
import { Company } from "./company.model";
import { ICompanyRepository } from "./company.repository";

export class CompanyService {
  constructor(
    private readonly repository: ICompanyRepository,
    private readonly eventEngine: EventEngine,
  ) {}

  createCompany(dto: CreateCompanyRequest): CompanyDto {
    const trimmedName = dto?.name?.trim() ?? "";

    if (trimmedName.length < 2 || trimmedName.length > 40) {
      throw new DomainError(
        400,
        "INVALID_REQUEST",
        "Назва компанії має містити від 2 до 40 символів.",
      );
    }

    const company = Company.create(trimmedName);
    this.repository.save(company);

    return company.toDto();
  }

  getAllCompanies(): CompanyDto[] {
    return this.repository.findAll().map((company) => company.toDto());
  }

  getCompanyById(id: string): CompanyDto {
    const company = this.repository.findById(id);

    if (!company) {
      throw new DomainError(
        404,
        "COMPANY_NOT_FOUND",
        "Компанію з таким ідентифікатором не знайдено.",
      );
    }

    return company.toDto();
  }

  advanceWeek(id: string): CompanyDto {
    const company = this.repository.findById(id);

    if (!company) {
      throw new DomainError(
        404,
        "COMPANY_NOT_FOUND",
        "Компанію з таким ідентифікатором не знайдено.",
      );
    }

    company.advanceWeek();

    if (company.state === "Active") {
      company.activeEvent = this.eventEngine.generateRandomEvent();
    }

    this.repository.save(company);

    return company.toDto();
  }

  getCompanySnapshots(id: string): WeeklySnapshotDto[] {
    const company = this.repository.findById(id);

    if (!company) {
      throw new DomainError(
        404,
        "COMPANY_NOT_FOUND",
        "Компанію з таким ідентифікатором не знайдено.",
      );
    }

    return [...company.snapshots];
  }
}
