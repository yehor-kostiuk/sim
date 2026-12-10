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

  async createCompany(dto: CreateCompanyRequest): Promise<CompanyDto> {
    const trimmedName = dto?.name?.trim() ?? "";

    if (trimmedName.length < 2 || trimmedName.length > 40) {
      throw new DomainError(
        400,
        "INVALID_REQUEST",
        "Назва компанії має містити від 2 до 40 символів.",
      );
    }

    const company = Company.create(trimmedName);
    await this.repository.save(company);

    return company.toDto();
  }

  async getAllCompanies(): Promise<CompanyDto[]> {
    const companies = await this.repository.findAll();
    return companies.map((company) => company.toDto());
  }

  async getCompanyById(id: string): Promise<CompanyDto> {
    const company = await this.repository.findById(id);

    if (!company) {
      throw new DomainError(
        404,
        "COMPANY_NOT_FOUND",
        "Компанію з таким ідентифікатором не знайдено.",
      );
    }

    return company.toDto();
  }

  async advanceWeek(id: string): Promise<CompanyDto> {
    const company = await this.repository.findById(id);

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

    await this.repository.save(company);

    return company.toDto();
  }

  async getCompanySnapshots(id: string): Promise<WeeklySnapshotDto[]> {
    const company = await this.repository.findById(id);

    if (!company) {
      throw new DomainError(
        404,
        "COMPANY_NOT_FOUND",
        "Компанію з таким ідентифікатором не знайдено.",
      );
    }

    return [...company.snapshots];
  }

  async deleteCompany(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);

    if (!deleted) {
      throw new DomainError(
        404,
        "COMPANY_NOT_FOUND",
        "Компанію з таким ідентифікатором не знайдено.",
      );
    }
  }
}
