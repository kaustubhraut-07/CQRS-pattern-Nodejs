import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

import { createTodo } from "../../domain/todo.js";
import { todoCreatedEvent } from "../events/todoCreatedEvent.js";

const schema = z.object({
  type: z.literal("todos/create"),
  payload: z.object({
    title: z.string().min(1).max(200),
  }),
});

export class CreateTodoHandler {
  #todoWriteRepository;
  #eventBus;

  constructor({ todoWriteRepository, eventBus }) {
    this.#todoWriteRepository = todoWriteRepository;
    this.#eventBus = eventBus;
  }

  async handle(command) {
    const { payload } = schema.parse(command);

    const id = uuidv4();
    const todo = createTodo({ id, title: payload.title, completed: false });
    await this.#todoWriteRepository.save(todo);

    await this.#eventBus.publish(
      todoCreatedEvent({ id: todo.id, title: todo.title, completed: todo.completed })
    );

    return { id: todo.id };
  }
}
