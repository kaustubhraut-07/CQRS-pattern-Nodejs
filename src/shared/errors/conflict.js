import { AppError } from "./AppError.js";

export function conflict(message = "Conflict", details) {
  return new AppError(message, { statusCode: 409, code: "CONFLICT", details });
}
