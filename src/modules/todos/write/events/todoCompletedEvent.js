export const TodoCompletedEventType = "todos/completed";

export function todoCompletedEvent({ id }) {
  return {
    type: TodoCompletedEventType,
    payload: { id },
  };
}
