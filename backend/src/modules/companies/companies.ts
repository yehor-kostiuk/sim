import { Router } from "express";
import { EventEngine } from "../events/event.engine";
import { CompanyFilterRule } from "./company-filter.rule";
import { companyRepository } from "./company.repository";
import { CompanyService } from "./company.service";
import { CompanyController } from "./company.controller";
import { EmployeeRetentionRule } from "./employee-retention.rule";

const eventEngine = new EventEngine();
const retentionRule = new EmployeeRetentionRule();
const filterRule = new CompanyFilterRule();
const companyService = new CompanyService(
  companyRepository,
  eventEngine,
  retentionRule,
  filterRule,
);
const companyController = new CompanyController(companyService);

export const companiesRouter = Router();

companiesRouter.post("/", companyController.create);
companiesRouter.get("/", companyController.getAll);
companiesRouter.get("/:id", companyController.getById);
companiesRouter.post("/:id/advance-week", companyController.advanceWeek);
companiesRouter.delete(
  "/:id/employees/:employeeId",
  companyController.dismissEmployee,
);
companiesRouter.get("/:id/snapshots", companyController.getSnapshots);
companiesRouter.delete("/:id", companyController.delete);
