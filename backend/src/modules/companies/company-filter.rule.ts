import { CompanyStage } from "@sim/shared";
import { Company } from "./company.model";

export interface CompanyFilterCriteria {
  search?: string;
  stage?: CompanyStage;
}

export class CompanyFilterRule {
  filter(companies: Company[], criteria?: CompanyFilterCriteria): Company[] {
    if (!criteria) {
      return companies;
    }

    const normalizedSearch = criteria.search?.trim().toLowerCase() ?? "";
    const targetStage = criteria.stage;

    return companies.filter((company) => {
      const matchesStage = !targetStage || company.stage === targetStage;
      const matchesName =
        normalizedSearch.length === 0 ||
        company.name.toLowerCase().includes(normalizedSearch);

      return matchesStage && matchesName;
    });
  }
}