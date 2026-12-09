import { Router } from "express";
import { prisma } from "../../db/prisma";
import {
  ICompanyRepository,
  InMemoryCompanyRepository,
  PrismaCompanyRepository,
} from "../companies/company.repository";
import { ActionValidator } from "./action.validator";
import { ActionService } from "./action.service";
import { ActionController } from "./action.controller";

const activeRepository: ICompanyRepository =
  process.env.STORAGE_MODE === "memory"
    ? new InMemoryCompanyRepository()
    : new PrismaCompanyRepository(prisma);

const actionValidator = new ActionValidator();
const actionService = new ActionService(activeRepository, actionValidator);
const actionController = new ActionController(actionService);

export const actionsRouter = Router();

actionsRouter.post("/:id/actions", actionController.perform);
