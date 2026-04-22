export function createTodo({ id, title, completed }) {
  return Object.freeze({
    id,
    title,
    completed,
  });
}
