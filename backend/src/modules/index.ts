import { Router } from "express";
import { companiesRouter } from "./companies/companies";
import { actionsRouter } from "./actions/actions";
import { eventsRouter } from "./events/events";

export const apiRouter = Router();

const storageMode = process.env.STORAGE_MODE === "memory" ? "memory" : "prisma";

apiRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", storage: storageMode });
});

apiRouter.use("/companies", companiesRouter);
apiRouter.use("/companies", actionsRouter);
apiRouter.use("/companies", eventsRouter);
