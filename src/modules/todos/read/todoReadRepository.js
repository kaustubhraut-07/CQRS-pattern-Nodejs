export class TodoReadRepository {
  #pool;

  constructor({ pool }) {
    this.#pool = pool;
  }

  async list() {
    const result = await this.#pool.query(
      "SELECT id, title, completed FROM todos_read ORDER BY created_at ASC"
    );
    return result.rows;
  }

  async getById(id) {
    const result = await this.#pool.query(
      "SELECT id, title, completed FROM todos_read WHERE id = $1",
      [id]
    );
    return result.rows[0] ?? null;
  }
}
