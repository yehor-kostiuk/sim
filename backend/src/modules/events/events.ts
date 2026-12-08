import { Router } from 'express';
import { companyRepository } from '../companies/company.repository';
import { EventEngine } from './event.engine';
import { EventService } from './event.service';
import { EventController } from './event.controller';

const eventEngine = new EventEngine();
const eventService = new EventService(companyRepository, eventEngine);
const eventController = new EventController(eventService);

export const eventsRouter = Router();

eventsRouter.post('/:id/events/resolve', eventController.resolve);
