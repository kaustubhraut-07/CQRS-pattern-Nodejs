export const MarkTodoCompletedCommandType = "todos/markCompleted";

export function markTodoCompletedCommand({ id }) {
  return {
    type: MarkTodoCompletedCommandType,
    payload: { id },
  };
}
