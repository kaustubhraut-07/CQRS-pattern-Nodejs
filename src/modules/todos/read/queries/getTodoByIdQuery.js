export const GetTodoByIdQueryType = "todos/getById";

export function getTodoByIdQuery({ id }) {
  return { type: GetTodoByIdQueryType, payload: { id } };
}
