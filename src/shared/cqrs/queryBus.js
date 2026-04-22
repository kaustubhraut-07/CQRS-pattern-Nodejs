import { AppError } from "../errors/AppError.js";

export class QueryBus {
  #handlersByType = new Map();

  register(queryType, handler) {
    if (this.#handlersByType.has(queryType)) {
      throw new AppError(`Query handler already registered for: ${queryType}`, {
        statusCode: 500,
        code: "DUPLICATE_QUERY_HANDLER",
      });
    }

    this.#handlersByType.set(queryType, handler);
  }

  async execute(query) {
    const handler = this.#handlersByType.get(query.type);
    if (!handler) {
      throw new AppError(`No query handler registered for: ${query.type}`, {
        statusCode: 500,
        code: "MISSING_QUERY_HANDLER",
      });
    }

    return handler.handle(query);
  }
}
