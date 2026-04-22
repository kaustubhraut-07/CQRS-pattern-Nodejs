export const TodoCreatedEventType = "todos/created";

export function todoCreatedEvent({ id, title, completed }) {
  return {
    type: TodoCreatedEventType,
    payload: { id, title, completed },
  };
}
