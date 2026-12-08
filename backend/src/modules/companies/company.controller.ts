import { Request, Response } from "express";
import { ApiError } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { CompanyService } from "./company.service";

export class CompanyController {
  constructor(private readonly service: CompanyService) {}

  create = (req: Request, res: Response): void => {
    try {
      const company = this.service.createCompany(req.body);
      res.status(201).json(company);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  getAll = (_req: Request, res: Response): void => {
    const companies = this.service.getAllCompanies();
    res.status(200).json(companies);
  };

  getById = (req: Request, res: Response): void => {
    try {
      const company = this.service.getCompanyById(String(req.params.id));
      res.status(200).json(company);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  advanceWeek = (req: Request, res: Response): void => {
    try {
      const company = this.service.advanceWeek(String(req.params.id));
      res.status(200).json(company);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  getSnapshots = (req: Request, res: Response): void => {
    try {
      const snapshots = this.service.getCompanySnapshots(String(req.params.id));
      res.status(200).json(snapshots);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  private handleError(res: Response, err: unknown): void {
    if (err instanceof DomainError) {
      const body: ApiError = { code: err.code, message: err.message };
      res.status(err.statusCode).json(body);
      return;
    }

    res.status(500).json({
      code: "INTERNAL_ERROR",
      message: "Внутрішня помилка сервера.",
    } satisfies ApiError);
  }
}
