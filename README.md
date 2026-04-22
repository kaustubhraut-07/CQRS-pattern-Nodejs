# CQRS Pattern (Node.js + Express) — Example Project

This repository is a small, clean example of **CQRS (Command Query Responsibility Segregation)** implemented in **Node.js**.

It is designed to be:

- **Readable**: clear file/folder naming and responsibilities
- **Maintainable**: small modules, explicit buses/handlers, centralized error handling
- **CQRS-focused**: separate **write model** (commands) and **read model** (queries)

> Note: This example uses **PostgreSQL** and keeps separate **write** and **read** tables. The read model is updated via an in-process EventBus + Projection.

---

## What is CQRS?

CQRS splits your application into two sides:

- **Command side (Write)**
  - Handles *intent* (“create todo”, “mark completed”)
  - Validates and applies business rules
  - Updates the **write model**
  - Publishes **events** (facts) like `TodoCreated`

- **Query side (Read)**
  - Handles fetching data (“list todos”, “get todo by id”)
  - Reads from a **read model** optimized for queries
  - Does **not** mutate state

In this project, the read model is updated using an in-process **EventBus** + **Projection**.

---

## Tech Used

- **Node.js** (ESM modules)
- **Express** (HTTP server)
- **Zod** (request + command/query validation)
- **uuid** (ID generation)
- **PostgreSQL** (persistence)
- **nodemon** (dev reload)

---

## Project Structure

```
src/
  app.js
  server.js

  shared/
    cqrs/
      commandBus.js
      queryBus.js
      eventBus.js
    errors/
      AppError.js
      conflict.js
      notFound.js
    http/
      errorMiddleware.js

  modules/
    todos/
      domain/
        todo.js

      write/
        commands/
          createTodoCommand.js
          markTodoCompletedCommand.js
        events/
          todoCreatedEvent.js
          todoCompletedEvent.js
        handlers/
          createTodoHandler.js
          markTodoCompletedHandler.js
        todoWriteRepository.js

      read/
        queries/
          listTodosQuery.js
          getTodoByIdQuery.js
        handlers/
          listTodosHandler.js
          getTodoByIdHandler.js
        projections/
          todoProjection.js
        todoReadRepository.js

      http/
        todoRoutes.js
```

### How data flows

1. HTTP route receives request
2. Route builds a **Command** or **Query** object
3. Route calls `commandBus.execute(...)` or `queryBus.execute(...)`
4. Command handler updates **write store** and publishes an **event**
5. Projection listens to events and updates the **read store**
6. Query handlers read from the **read store**

---

## How to Run

### Prerequisites

- Install **Node.js 18+** (recommended)
- PostgreSQL installed locally (or provide a `DATABASE_URL`)

### 1) Create Database + Tables

Open `psql` and run the following commands.

#### Create a database

```sql
CREATE DATABASE cqrs_todos;
```

Connect to it:

```sql
\c cqrs_todos
```

#### Create tables (write model + read model)

```sql
CREATE TABLE IF NOT EXISTS todos_write (
  id UUID PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS todos_read (
  id UUID PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

If you want `updated_at` to auto-update on changes:

```sql
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS trg_todos_write_updated_at ON todos_write;
CREATE TRIGGER trg_todos_write_updated_at
BEFORE UPDATE ON todos_write
FOR EACH ROW
EXECUTE PROCEDURE set_updated_at();

DROP TRIGGER IF EXISTS trg_todos_read_updated_at ON todos_read;
CREATE TRIGGER trg_todos_read_updated_at
BEFORE UPDATE ON todos_read
FOR EACH ROW
EXECUTE PROCEDURE set_updated_at();
```

### 2) Configure Environment Variables

Create a `.env` file in the project root (same level as `package.json`).

You can use either **one connection string**:

```bash
PORT=3000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/cqrs_todos
```

Or **separate PG variables**:

```bash
PORT=3000
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=cqrs_todos
```

### Install

From the project root:

```bash
npm install
```

### Start (Development)

```bash
npm run dev
```

Server will run at:

- `http://localhost:3000`

### Start (Production mode)

```bash
npm start
```

---

## Health Check

- `GET /health`

Response:

```json
{ "ok": true }
```

---

## API Endpoints

### 1) Create a Todo (Command)

**Request**

- `POST /todos`
- body:

```json
{ "title": "Buy milk" }
```

**Response (201)**

```json
{ "id": "<uuid>" }
```

---

### 2) Mark Todo as Completed (Command)

**Request**

- `POST /todos/:id/complete`

Example:

```bash
curl -X POST http://localhost:3000/todos/<uuid>/complete
```

**Response (200)**

```json
{ "ok": true }
```

---

### 3) List Todos (Query)

**Request**

- `GET /todos`

**Response (200)**

```json
[
  {
    "id": "<uuid>",
    "title": "Buy milk",
    "completed": false
  }
]
```

---

### 4) Get Todo By Id (Query)

**Request**

- `GET /todos/:id`

**Response (200)**

```json
{
  "id": "<uuid>",
  "title": "Buy milk",
  "completed": true
}
```

---

## Example Usage (Quick Test)

### Create

```bash
curl -s -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Learn CQRS\"}" 
```

Copy the returned `id`.

### Complete

```bash
curl -s -X POST http://localhost:3000/todos/<id>/complete
```

### Read

```bash
curl -s http://localhost:3000/todos
curl -s http://localhost:3000/todos/<id>
```

---

## Notes / Next Improvements

If you want to make this closer to a production CQRS setup:

- Use a real database for the **write model** (Postgres/Mongo)
- Build the **read model** via async projections (Kafka/RabbitMQ)
- Add idempotency + retries for event handling
- Add tests for command/query handlers
- Add authentication/authorization (commands usually need stricter security than queries)

---

## License

This is an educational example. Use and modify freely.
