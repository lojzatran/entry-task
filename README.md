# Zentask

A full-stack todo app: a NestJS REST API with PostgreSQL in `backend/`, and the React frontend
in the repository root. The assignment brief is kept as it was given, [below](#the-assignment).

## Running it

You need Docker with Compose and Node.js 24.

```sh
npm install
npm run dev   # PostgreSQL 17, the backend on http://localhost:8000, the frontend on http://localhost:5173
```

`npm run dev` runs `docker compose up -d --wait`, which starts the database and the backend in
the background and waits until both are healthy, and then starts Vite. Stopping Vite leaves the
containers running; `docker compose down` stops them. The two halves also run separately:
`docker compose up` for the backend, `npm start` for the frontend.

The backend runs its database migrations when it starts. All settings are in
`docker-compose.yml`, so a clean clone needs no `.env` file. The frontend calls `/api`, which
the Vite dev server proxies to the backend, so the browser sees a single origin and the session
cookie needs no CORS.

## OpenAPI schema

- The schema: [`backend/openapi.yaml`](./backend/openapi.yaml)
- Swagger UI of the running backend: http://localhost:8000/api/doc (the JSON is at
  http://localhost:8000/api/doc-json)

Errors are [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem details
(`application/problem+json`); a validation error lists the invalid fields.

## Configuration

The backend reads these environment variables, set in `docker-compose.yml`. An invalid value
stops it at startup, with a message naming the variable.

| Variable          | Default | Meaning                                          |
| ----------------- | ------- | ------------------------------------------------ |
| `TODO_KEY_PREFIX` | `ZEN`   | Prefix of todo keys, 1 to 10 uppercase letters   |
| `TODO_KEY_DIGITS` | `5`     | Number of digits in a todo key, 1 to 12          |
| `DATABASE_URL`    | none    | `postgres://` URL of the database                |
| `PORT`            | `8000`  | Port the backend listens on inside its container |

Todo keys that already exist keep the format they were created with. When a user's keys run out of
digits, creating a todo fails (see [Known limitations](#known-limitations)).

## Tests and checks

Frontend, in the repository root:

```sh
npm run lint && npm run format:check && npm run typecheck && npm test
```

Backend, in `backend/`. The tests run against the `zentask_test` database of the Compose
PostgreSQL on `127.0.0.1:55432`, so start it first (`docker compose up db` is enough), or point
`TEST_DATABASE_URL` at another database.

```sh
cd backend
npm install
npm run lint && npm run format:check && npm run typecheck && npm test
```

## Regenerating the schema and the frontend types

The OpenAPI schema is generated from the backend code, and the frontend's API types
(`src/api/schema.ts`) from the schema. After changing the API:

```sh
cd backend && npm run openapi:export   # writes backend/openapi.yaml
cd .. && npm run api:types             # writes src/api/schema.ts
```

A backend test fails when the committed `openapi.yaml` does not match the code.

## Decisions

The bigger ones are written up as ADRs in [`docs/adr`](./docs/adr).

- **TypeScript and NestJS 12, not PHP.** I have never worked with PHP, and the assignment wants
  code I own and can extend live. See [ADR 0001](./docs/adr/0001-typescript-and-nestjs-for-the-backend.md).
- **TypeORM and PostgreSQL**, with committed migrations. **zod** schemas validate requests
  through Nest's built-in Standard Schema support, and the same schemas describe the API in
  OpenAPI.
- **Server-side sessions** from the official `@nestjs/authentication`: the session lives in the
  database and the browser holds only a token in an `HttpOnly`, `Secure`, `SameSite=Lax`
  cookie (`sid`), so logout really ends the session. The cookie is not called `__Host-sid`, the
  package's default, because Safari drops `__Host-` cookies on `http://localhost`. See
  [ADR 0002](./docs/adr/0002-server-side-sessions.md).
- **CSRF protection**: `SameSite=Lax`, and Nest's `app.enableCsrfProtection()`, which refuses
  state-changing requests from other origins with 403.
- **Todo keys** come from a per-user counter, incremented in application code inside the
  transaction that creates the todo. The user's row is locked while the counter is read, so
  todos created by one user at the same moment each get the next key. A unique constraint on
  (user, key) guards against duplicates, and deleting a todo never lowers the counter. See
  [ADR 0003](./docs/adr/0003-todo-keys-with-a-row-lock.md).
- **Another user's todo answers 404**, so its existence is not revealed.
- **Frontend**: a custom component system with CSS Modules, React Query for server state,
  react-router 7 (version 8 is ESM-only, which the scaffold's Jest cannot load), and API types
  generated from the OpenAPI schema.

## Known limitations

- **Todo keys can run out.** When a user's keys run out of digits (the 100,000th todo with 5
  digits), creating a todo fails with a 500 error instead of making the key longer.
- **Sessions expire** after 1 day without activity, and after 7 days in any case.
- **No account management** beyond register, login and logout: no password change or reset,
  no account deletion.
- **No pagination** of the todo list, and no limit on login attempts.

---

# The assignment

> Quick Overview
> **The repository**
> A React scaffold built on Vite with TypeScript. There is no backend
> prepared — that's up to you.

**The app**<br/>
This is what you will build: open `prototype/index.html` in your browser — a
clickable preview with mocked data, handed over the same way our product team
hands work to us.

**Use of AI** <br/>
We advise you to use AI tools (Claude, Copilot, Cursor, …) — we do, daily.
But submit only code you own: in the interview you will extend this exact
project live.

**Scope & quality** <br/>
Build exactly what's listed — nothing more. No extra features, no
over-engineering. We grade quality, not quantity: show us the best code you
can write.

![Zentask](./src/assets/readme/banner.png)

## Backend

Build your own REST API. From scratch.

- **PHP is strongly advised** — it is our stack (Symfony welcome). If you
  really don't work with PHP, use your preferred technology.
- **Auth is cookie-based**: register, login, logout. No tokens in
  `localStorage`, CSRF protection is a bonus.
- **Todos belong to users**: full CRUD + complete/incomplete, and a user can
  only ever see or touch their own todos.
- **Each todo gets a Jira-like key** (e.g. `ZEN00001`): prefix and digit count
  are set in backend config. Keys are per user, sequential, unique and never
  reused. Generate them in application code: no DB auto-increment, sequences,
  triggers or stored procedures.
- **OpenAPI schema is a required deliverable**: document your API
  and tell us in the README where to find it.
- **Persistence is your choice** — pick something you can defend.
- **`docker compose up` must start your backend (and database)**. If we can't
  run it in 5 minutes, we can't review it.

## Frontend

Build it against your own API, matching the prototype in `prototype/index.html`.

1. Login and register pages
2. A todo list with all todos of the logged-in user
3. Each todo has a quick actions button revealing delete and complete
4. Clicking a todo opens the todo detail page
5. The detail shows the todo in full length, with edit, delete, and
   mark-as-completed actions
6. The task form tracks unsaved changes: Save/Create stays disabled until the
   form is valid and actually differs from the saved values — reverting your
   edits re-disables it. Discard restores the saved values.

#### Technical requirements

- **Stateful fetching**: loading, error, and success states are handled.
- **Error handling**: failed requests surface to the user.
- **Component system**: basic building blocks (Button, Checkbox, Card…).
- **A tested utility function**: at least one utility covered with Jest.

#### Tooling

- Design tokens (colors, typography) live in `src/theme/tokens.ts` — wire them into any styling solution you like
- For unit testing, [Jest](https://jestjs.io/) is already installed
- Use our prettier, eslint, and typescript config for static testing
  `npm run lint`, `npm run format:check`, `npm run typecheck`

## Before you submit

Make sure every box ticks — on a clean machine, not just yours:

- [ ] `docker compose up` starts your backend — PHP or Node — together with its database
- [ ] `npm install`, then `npm start` runs the frontend (on `http://localhost:5173`) against it
- [ ] All tests pass: `npm test`
- [ ] Lint, formatting and types are clean: `npm run lint && npm run format:check && npm run typecheck`
- [ ] Your README explains the setup and where the OpenAPI schema lives

Feel free to update the README with any notes, feedback or comments.

**That's it! Good luck!**
