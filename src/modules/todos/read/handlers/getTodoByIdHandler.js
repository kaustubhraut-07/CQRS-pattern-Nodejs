import { z } from "zod";

import { notFound } from "../../../../shared/errors/notFound.js";

const schema = z.object({
  type: z.literal("todos/getById"),
  payload: z.object({
    id: z.string().uuid(),
  }),
});

export class GetTodoByIdHandler {
  #todoReadRepository;

  constructor({ todoReadRepository }) {
    this.#todoReadRepository = todoReadRepository;
  }

  async handle(query) {
    const { payload } = schema.parse(query);

    const todo = await this.#todoReadRepository.getById(payload.id);
    if (!todo) throw notFound("Todo not found", { id: payload.id });

    return todo;
  }
}
