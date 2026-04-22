import { AppError } from "../errors/AppError.js";

export class CommandBus {
  #handlersByType = new Map();

  register(commandType, handler) {
    if (this.#handlersByType.has(commandType)) {
      throw new AppError(`Command handler already registered for: ${commandType}`, {
        statusCode: 500,
        code: "DUPLICATE_COMMAND_HANDLER",
      });
    }

    this.#handlersByType.set(commandType, handler);
  }

  async execute(command) {
    const handler = this.#handlersByType.get(command.type);
    if (!handler) {
      throw new AppError(`No command handler registered for: ${command.type}`, {
        statusCode: 500,
        code: "MISSING_COMMAND_HANDLER",
      });
    }

    return handler.handle(command);
  }
}
