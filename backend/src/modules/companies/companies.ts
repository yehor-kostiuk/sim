import { Router } from "express";
import { EventEngine } from "../events/event.engine";
import { companyRepository } from "./company.repository";
import { CompanyService } from "./company.service";
import { CompanyController } from "./company.controller";

const eventEngine = new EventEngine();
const companyService = new CompanyService(companyRepository, eventEngine);
const companyController = new CompanyController(companyService);

export const companiesRouter = Router();

companiesRouter.post("/", companyController.create);
companiesRouter.get("/", companyController.getAll);
companiesRouter.get("/:id", companyController.getById);
companiesRouter.post("/:id/advance-week", companyController.advanceWeek);
companiesRouter.get("/:id/snapshots", companyController.getSnapshots);
companiesRouter.delete("/:id", companyController.delete);
