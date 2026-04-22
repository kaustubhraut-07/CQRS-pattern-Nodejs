import { AppError } from "./AppError.js";

export function notFound(message = "Not found", details) {
  return new AppError(message, { statusCode: 404, code: "NOT_FOUND", details });
}
