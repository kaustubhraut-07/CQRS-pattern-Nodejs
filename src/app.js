import express from "express";

import { registerTodoRoutes } from "./modules/todos/http/todoRoutes.js";
import { errorMiddleware } from "./shared/http/errorMiddleware.js";
import { createPgPool } from "./shared/db/pgPool.js";

export function createApp() {
  const app = express();

  const pool = createPgPool();

  app.use(express.json());

  app.get("/health", (req, res) => {
    res.json({ ok: true });
  });

  registerTodoRoutes(app, { pool });

  app.use(errorMiddleware);

  return app;
}
