export class TodoWriteRepository {
  #pool;

  constructor({ pool }) {
    this.#pool = pool;
  }

  async getById(id) {
    const result = await this.#pool.query(
      "SELECT id, title, completed FROM todos_write WHERE id = $1",
      [id]
    );
    return result.rows[0] ?? null;
  }

  async save(todo) {
    await this.#pool.query(
      "INSERT INTO todos_write (id, title, completed) VALUES ($1, $2, $3) ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, completed = EXCLUDED.completed",
      [todo.id, todo.title, todo.completed]
    );
  }
}
