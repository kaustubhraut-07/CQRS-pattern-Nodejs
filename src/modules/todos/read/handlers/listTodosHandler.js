import { z } from "zod";

const schema = z.object({
  type: z.literal("todos/list"),
  payload: z.object({}),
});

export class ListTodosHandler {
  #todoReadRepository;

  constructor({ todoReadRepository }) {
    this.#todoReadRepository = todoReadRepository;
  }

  async handle(query) {
    schema.parse(query);
    return this.#todoReadRepository.list();
  }
}
