import { describe, expect, it } from "vitest";
import { Company } from "./company.model";
import { CompanyFilterRule } from "./company-filter.rule";

describe("CompanyFilterRule", () => {
  const rule = new CompanyFilterRule();

  const c1 = Company.create("Alpha Tech");
  const c2 = Company.create("Beta AI");
  c2.stage = "Small Startup";
  const c3 = Company.create("Alpha Cloud");
  c3.stage = "Corporation";

  it("повертає всі компанії, якщо критерії фільтрації не задані", () => {
    expect(rule.filter([c1, c2, c3])).toHaveLength(3);
  });

  it("фільтрує компанії за назвою без урахування регістру", () => {
    const result = rule.filter([c1, c2, c3], { search: "  alpha " });
    expect(result.map((c) => c.name)).toEqual(["Alpha Tech", "Alpha Cloud"]);
  });

  it("фільтрує компанії за етапом розвитку", () => {
    const result = rule.filter([c1, c2, c3], { stage: "Small Startup" });
    expect(result.map((c) => c.name)).toEqual(["Beta AI"]);
  });

  it("поєднує фільтрацію за назвою та етапом розвитку", () => {
    const result = rule.filter([c1, c2, c3], {
      search: "alpha",
      stage: "Corporation",
    });
    expect(result.map((c) => c.name)).toEqual(["Alpha Cloud"]);
  });
});