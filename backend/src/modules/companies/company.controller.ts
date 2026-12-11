import { Request, Response } from "express";
import { ApiError, CompanyStage } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { CompanyService } from "./company.service";

export class CompanyController {
  constructor(private readonly service: CompanyService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const company = await this.service.createCompany(req.body);
      res.status(201).json(company);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const search =
        typeof req.query.search === "string" ? req.query.search : undefined;
      const stage =
        typeof req.query.stage === "string"
          ? (req.query.stage as CompanyStage)
          : undefined;

      const companies = await this.service.getAllCompanies({ search, stage });
      res.status(200).json(companies);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const company = await this.service.getCompanyById(String(req.params.id));
      res.status(200).json(company);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  advanceWeek = async (req: Request, res: Response): Promise<void> => {
    try {
      const company = await this.service.advanceWeek(String(req.params.id));
      res.status(200).json(company);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  dismissEmployee = async (req: Request, res: Response): Promise<void> => {
    try {
      const company = await this.service.dismissEmployee(
        String(req.params.id),
        String(req.params.employeeId),
      );
      res.status(200).json(company);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  getSnapshots = async (req: Request, res: Response): Promise<void> => {
    try {
      const snapshots = await this.service.getCompanySnapshots(
        String(req.params.id),
      );
      res.status(200).json(snapshots);
    } catch (err) {
      this.handleError(res, err);
    }
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      await this.service.deleteCompany(String(req.params.id));
      res.status(204).send();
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
