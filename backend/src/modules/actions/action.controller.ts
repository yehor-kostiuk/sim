import { Request, Response } from "express";
import { ApiError } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { ActionService } from "./action.service";

export class ActionController {
  constructor(private readonly service: ActionService) {}

  perform = async (req: Request, res: Response): Promise<void> => {
    try {
      const company = await this.service.performAction(
        String(req.params.id),
        req.body,
      );
      res.status(200).json(company);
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
