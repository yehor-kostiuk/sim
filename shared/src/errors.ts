export type ErrorCode =
  | "INVALID_REQUEST"
  | "COMPANY_NOT_FOUND"
  | "NO_ACTIONS_LEFT"
  | "INSUFFICIENT_FUNDS"
  | "UNRESOLVED_EVENT"
  | "EVENT_NOT_FOUND"
  | "EMPLOYEE_NOT_FOUND"
  | "GAME_OVER"
  | "INTERNAL_ERROR";

export interface ApiError {
  code: ErrorCode;
  message: string;
}
