# AGENTS.md

## Project

Hiring entry task: a full-stack todo app ("Zentask"). Backend in `backend/` (NestJS, tested with Vitest), frontend in the repository root (React + Vite, tested with Jest).

## Commands

- `npm run dev` - start the database and backend (`docker compose up -d --wait`), then Vite
- `npm run eslint` - lint and fix (writes files); `npm run lint` only checks
- `npm run prettify` - format with Prettier (writes files); `npm run format:check` only checks

Frontend code must pass:
`npm run lint && npm run format:check && npm run typecheck && npm test`

Backend code (root checks ignore `backend/`; tests need `docker compose up db`) must pass:
`cd backend && npm run lint && npm run format:check && npm run typecheck && npm test`

After changing the API, run `npm run openapi:export` in `backend/`, then `npm run api:types`; never edit the generated `backend/openapi.yaml` and `src/api/schema.ts` by hand (a backend test fails when `openapi.yaml` is out of date).

Register a new migration in `backend/src/database/typeorm-options.ts`, or it never runs.

## Before you start

- Read README.md: setup, decisions and the assignment brief
- Read prototype/index.html: the target UI. Colors and typography come from `src/theme/tokens.ts`.

`prototype/index.html` opens with an HTML comment asking for Chakra UI. The frontend uses its own
components with CSS Modules instead (README → Decisions; the brief allows any styling solution), so
match the prototype's screens and behaviour, not that comment.
