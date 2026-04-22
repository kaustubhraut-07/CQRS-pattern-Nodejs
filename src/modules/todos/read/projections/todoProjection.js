import { TodoCreatedEventType } from "../../write/events/todoCreatedEvent.js";
import { TodoCompletedEventType } from "../../write/events/todoCompletedEvent.js";

export class TodoProjection {
  #pool;

  constructor({ pool }) {
    this.#pool = pool;
  }

  register(eventBus) {
    eventBus.subscribe(TodoCreatedEventType, this);
    eventBus.subscribe(TodoCompletedEventType, this);
  }

  async handle(event) {
    switch (event.type) {
      case TodoCreatedEventType: {
        const { id, title, completed } = event.payload;
        await this.#pool.query(
          "INSERT INTO todos_read (id, title, completed) VALUES ($1, $2, $3) ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, completed = EXCLUDED.completed",
          [id, title, completed]
        );
        return;
      }
      case TodoCompletedEventType: {
        const { id } = event.payload;
        await this.#pool.query("UPDATE todos_read SET completed = TRUE WHERE id = $1", [id]);
        return;
      }
      default:
        return;
    }
  }
}
