import { Company } from "./company.model";

export interface ICompanyRepository {
  findAll(): Company[];
  findById(id: string): Company | undefined;
  save(company: Company): Company;
}

export class InMemoryCompanyRepository implements ICompanyRepository {
  private readonly storage = new Map<string, Company>();

  findAll(): Company[] {
    return Array.from(this.storage.values());
  }

  findById(id: string): Company | undefined {
    return this.storage.get(id);
  }

  save(company: Company): Company {
    this.storage.set(company.id, company);
    return company;
  }
}

export const companyRepository = new InMemoryCompanyRepository();
