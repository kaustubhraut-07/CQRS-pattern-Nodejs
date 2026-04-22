import pg from "pg";

const { Pool } = pg;

export function createPgPool() {
  const connectionString = process.env.DATABASE_URL;

  if (connectionString) {
    return new Pool({ connectionString });
  }

  return new Pool({
    host: process.env.PGHOST ?? "localhost",
    port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
    user: process.env.PGUSER ?? "postgres",
    password: process.env.PGPASSWORD ?? "postgres",
    database: process.env.PGDATABASE ?? "cqrs_todos",
  });
}
