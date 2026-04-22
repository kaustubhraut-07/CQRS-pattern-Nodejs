import { z } from "zod";

import { CommandBus } from "../../../shared/cqrs/commandBus.js";
import { QueryBus } from "../../../shared/cqrs/queryBus.js";
import { EventBus } from "../../../shared/cqrs/eventBus.js";

import { TodoWriteRepository } from "../write/todoWriteRepository.js";
import { TodoReadRepository } from "../read/todoReadRepository.js";

import { CreateTodoCommandType, createTodoCommand } from "../write/commands/createTodoCommand.js";
import {
  MarkTodoCompletedCommandType,
  markTodoCompletedCommand,
} from "../write/commands/markTodoCompletedCommand.js";

import { ListTodosQueryType, listTodosQuery } from "../read/queries/listTodosQuery.js";
import { GetTodoByIdQueryType, getTodoByIdQuery } from "../read/queries/getTodoByIdQuery.js";

import { CreateTodoHandler } from "../write/handlers/createTodoHandler.js";
import { MarkTodoCompletedHandler } from "../write/handlers/markTodoCompletedHandler.js";

import { ListTodosHandler } from "../read/handlers/listTodosHandler.js";
import { GetTodoByIdHandler } from "../read/handlers/getTodoByIdHandler.js";

import { TodoProjection } from "../read/projections/todoProjection.js";

const createSchema = z.object({ title: z.string().min(1).max(200) });
const idParamSchema = z.object({ id: z.string().uuid() });

export function registerTodoRoutes(app, { pool }) {
  const eventBus = new EventBus();
  const commandBus = new CommandBus();
  const queryBus = new QueryBus();

  const todoWriteRepository = new TodoWriteRepository({ pool });
  const todoReadRepository = new TodoReadRepository({ pool });

  const projection = new TodoProjection({ pool });
  projection.register(eventBus);

  commandBus.register(
    CreateTodoCommandType,
    new CreateTodoHandler({ todoWriteRepository, eventBus })
  );
  commandBus.register(
    MarkTodoCompletedCommandType,
    new MarkTodoCompletedHandler({ todoWriteRepository, eventBus })
  );

  queryBus.register(ListTodosQueryType, new ListTodosHandler({ todoReadRepository }));
  queryBus.register(GetTodoByIdQueryType, new GetTodoByIdHandler({ todoReadRepository }));

  app.post("/todos", async (req, res, next) => {
    try {
      const body = createSchema.parse(req.body);
      const result = await commandBus.execute(createTodoCommand(body));
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post("/todos/:id/complete", async (req, res, next) => {
    try {
      const params = idParamSchema.parse(req.params);
      const result = await commandBus.execute(markTodoCompletedCommand(params));
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get("/todos", async (req, res, next) => {
    try {
      const result = await queryBus.execute(listTodosQuery());
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get("/todos/:id", async (req, res, next) => {
    try {
      const params = idParamSchema.parse(req.params);
      const result = await queryBus.execute(getTodoByIdQuery(params));
      res.json(result);
    } catch (err) {
      next(err);
    }
  });
}
