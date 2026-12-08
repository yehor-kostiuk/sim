import { Router } from "express";
import { companiesRouter } from "./companies/companies";
import { actionsRouter } from "./actions/actions";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", storage: "in-memory" });
});

apiRouter.use("/companies", companiesRouter);
apiRouter.use("/companies", actionsRouter);
