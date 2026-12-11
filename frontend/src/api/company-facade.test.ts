import { describe, expect, it } from "vitest";
import { CompanyApiFacade, type IHttpClient } from "./company-facade";

class FakeHttpClient implements IHttpClient {
  public lastPath: string | null = null;
  public lastOptions: RequestInit | undefined;
  public nextResponse: unknown = [];
  public nextError: Error | null = null;

  async request<T>(path: string, options?: RequestInit): Promise<T> {
    this.lastPath = path;
    this.lastOptions = options;

    if (this.nextError) {
      throw this.nextError;
    }

    return this.nextResponse as T;
  }
}

describe("CompanyApiFacade", () => {
  it("getCompanies формує URL із параметрами search і stage", async () => {
    const fakeHttp = new FakeHttpClient();
    fakeHttp.nextResponse = [{ id: "1", name: "Alpha" }];
    const facade = new CompanyApiFacade(fakeHttp);

    const companies = await facade.getCompanies({
      search: "  Alpha ",
      stage: "Garage",
    });

    expect(fakeHttp.lastPath).toBe("/api/companies?search=Alpha&stage=Garage");
    expect(fakeHttp.lastOptions).toBeUndefined();
    expect(companies).toHaveLength(1);
  });

  it("createCompany надсилає POST /api/companies із серіалізованим тілом", async () => {
    const fakeHttp = new FakeHttpClient();
    fakeHttp.nextResponse = { id: "c-1", name: "Nova Tech" };
    const facade = new CompanyApiFacade(fakeHttp);

    const created = await facade.createCompany({ name: "Nova Tech" });

    expect(fakeHttp.lastPath).toBe("/api/companies");
    expect(fakeHttp.lastOptions?.method).toBe("POST");
    expect(fakeHttp.lastOptions?.body).toBe(
      JSON.stringify({ name: "Nova Tech" }),
    );
    expect(created.name).toBe("Nova Tech");
  });

  it("dismissEmployee надсилає DELETE /api/companies/:id/employees/:employeeId", async () => {
    const fakeHttp = new FakeHttpClient();
    fakeHttp.nextResponse = {
      id: "c-1",
      employees: [],
      dismissals: [{ id: "d-1", employeeName: "Тарас" }],
    };
    const facade = new CompanyApiFacade(fakeHttp);

    const updated = await facade.dismissEmployee("c-1", "emp-7");

    expect(fakeHttp.lastPath).toBe("/api/companies/c-1/employees/emp-7");
    expect(fakeHttp.lastOptions?.method).toBe("DELETE");
    expect(updated.employees).toHaveLength(0);
  });

  it("advanceWeek надсилає POST /api/companies/:id/advance-week і прокидає помилку сервера", async () => {
    const fakeHttp = new FakeHttpClient();
    fakeHttp.nextError = new Error(
      "Спочатку прийміть рішення щодо поточної події тижня.",
    );
    const facade = new CompanyApiFacade(fakeHttp);

    await expect(facade.advanceWeek("c-1")).rejects.toThrow(
      "Спочатку прийміть рішення щодо поточної події тижня.",
    );
    expect(fakeHttp.lastPath).toBe("/api/companies/c-1/advance-week");
    expect(fakeHttp.lastOptions?.method).toBe("POST");
  });

  it("deleteCompany надсилає DELETE /api/companies/:id", async () => {
    const fakeHttp = new FakeHttpClient();
    const facade = new CompanyApiFacade(fakeHttp);

    await facade.deleteCompany("c-42");

    expect(fakeHttp.lastPath).toBe("/api/companies/c-42");
    expect(fakeHttp.lastOptions?.method).toBe("DELETE");
  });
});
