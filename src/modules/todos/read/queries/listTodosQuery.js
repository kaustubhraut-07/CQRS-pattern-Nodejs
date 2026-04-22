export const ListTodosQueryType = "todos/list";

export function listTodosQuery() {
  return { type: ListTodosQueryType, payload: {} };
}
