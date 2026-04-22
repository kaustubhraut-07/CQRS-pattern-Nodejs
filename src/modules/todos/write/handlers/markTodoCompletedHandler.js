import { z } from "zod";

import { notFound } from "../../../../shared/errors/notFound.js";
import { todoCompletedEvent } from "../events/todoCompletedEvent.js";

const schema = z.object({
  type: z.literal("todos/markCompleted"),
  payload: z.object({
    id: z.string().uuid(),
  }),
});

export class MarkTodoCompletedHandler {
  #todoWriteRepository;
  #eventBus;

  constructor({ todoWriteRepository, eventBus }) {
    this.#todoWriteRepository = todoWriteRepository;
    this.#eventBus = eventBus;
  }

  async handle(command) {
    const { payload } = schema.parse(command);

    const todo = await this.#todoWriteRepository.getById(payload.id);
    if (!todo) throw notFound("Todo not found", { id: payload.id });

    const updated = { ...todo, completed: true };
    await this.#todoWriteRepository.save(updated);

    await this.#eventBus.publish(todoCompletedEvent({ id: updated.id }));

    return { ok: true };
  }
}
