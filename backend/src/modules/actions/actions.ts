import { Router } from "express";
import { companyRepository } from "../companies/company.repository";
import { ActionValidator } from "./action.validator";
import { ActionService } from "./action.service";
import { ActionController } from "./action.controller";

const actionValidator = new ActionValidator();
const actionService = new ActionService(companyRepository, actionValidator);
const actionController = new ActionController(actionService);

export const actionsRouter = Router();

actionsRouter.post("/:id/actions", actionController.perform);
