import type {
  CompanyDto,
  CompanyStage,
  CreateCompanyRequest,
  PerformActionRequest,
  ResolveEventRequest,
  WeeklySnapshotDto,
} from "@sim/shared";
import { apiRequest } from "./client";

export interface IHttpClient {
  request<T>(path: string, options?: RequestInit): Promise<T>;
}

export class FetchHttpClient implements IHttpClient {
  request<T>(path: string, options?: RequestInit): Promise<T> {
    return apiRequest<T>(path, options);
  }
}

export interface CompanySearchParams {
  search?: string;
  stage?: CompanyStage | "";
}

export class CompanyApiFacade {
  private readonly httpClient: IHttpClient;

  constructor(httpClient: IHttpClient) {
    this.httpClient = httpClient;
  }

  getCompanies(params?: CompanySearchParams): Promise<CompanyDto[]> {
    const query = new URLSearchParams();
    if (params?.search?.trim()) {
      query.set("search", params.search.trim());
    }
    if (params?.stage) {
      query.set("stage", params.stage);
    }

    const queryString = query.toString();
    const url = queryString
      ? `/api/companies?${queryString}`
      : "/api/companies";

    return this.httpClient.request<CompanyDto[]>(url);
  }

  getCompanyById(id: string): Promise<CompanyDto> {
    return this.httpClient.request<CompanyDto>(`/api/companies/${id}`);
  }

  createCompany(payload: CreateCompanyRequest): Promise<CompanyDto> {
    return this.httpClient.request<CompanyDto>("/api/companies", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  performAction(
    companyId: string,
    payload: PerformActionRequest,
  ): Promise<CompanyDto> {
    return this.httpClient.request<CompanyDto>(
      `/api/companies/${companyId}/actions`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  }

  advanceWeek(companyId: string): Promise<CompanyDto> {
    return this.httpClient.request<CompanyDto>(
      `/api/companies/${companyId}/advance-week`,
      {
        method: "POST",
      },
    );
  }

  resolveEvent(
    companyId: string,
    payload: ResolveEventRequest,
  ): Promise<CompanyDto> {
    return this.httpClient.request<CompanyDto>(
      `/api/companies/${companyId}/events/resolve`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  }

  getSnapshots(companyId: string): Promise<WeeklySnapshotDto[]> {
    return this.httpClient.request<WeeklySnapshotDto[]>(
      `/api/companies/${companyId}/snapshots`,
    );
  }

  dismissEmployee(companyId: string, employeeId: string): Promise<CompanyDto> {
    return this.httpClient.request<CompanyDto>(
      `/api/companies/${companyId}/employees/${employeeId}`,
      {
        method: "DELETE",
      },
    );
  }

  deleteCompany(companyId: string): Promise<void> {
    return this.httpClient.request<void>(`/api/companies/${companyId}`, {
      method: "DELETE",
    });
  }
}

export const companyFacade = new CompanyApiFacade(new FetchHttpClient());
