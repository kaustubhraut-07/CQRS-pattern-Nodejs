export const CreateTodoCommandType = "todos/create";

export function createTodoCommand({ title }) {
  return {
    type: CreateTodoCommandType,
    payload: { title },
  };
}
