import { Router } from "express";
import { prisma } from "../../db/prisma";
import {
  ICompanyRepository,
  InMemoryCompanyRepository,
  PrismaCompanyRepository,
} from "../companies/company.repository";
import { EventEngine } from "./event.engine";
import { EventService } from "./event.service";
import { EventController } from "./event.controller";

const activeRepository: ICompanyRepository =
  process.env.STORAGE_MODE === "memory"
    ? new InMemoryCompanyRepository()
    : new PrismaCompanyRepository(prisma);

const eventEngine = new EventEngine();
const eventService = new EventService(activeRepository, eventEngine);
const eventController = new EventController(eventService);

export const eventsRouter = Router();

eventsRouter.post("/:id/events/resolve", eventController.resolve);
