import { Request, Response } from "express";
import { ApiError } from "@sim/shared";
import { DomainError } from "../../shared/domain-error";
import { EventService } from "./event.service";

export class EventController {
  constructor(private readonly service: EventService) {}

  resolve = async (req: Request, res: Response): Promise<void> => {
    try {
      const optionId = String(req.body?.optionId ?? "");
      const company = await this.service.resolveEvent(
        String(req.params.id),
        optionId,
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
