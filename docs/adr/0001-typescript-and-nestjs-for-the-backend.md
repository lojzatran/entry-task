# 1. TypeScript and NestJS for the backend, not PHP

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

The assignment leaves the backend technology open, but leans one way:

> PHP is strongly advised — it is our stack (Symfony welcome). If you really don't work with PHP,
> use your preferred technology.

It also sets the rule that decides the question:

> We advise you to use AI tools (Claude, Copilot, Cursor, …) — we do, daily. But submit only code
> you own: in the interview you will extend this exact project live.

So the goal is not only working code. I have to understand every line and be able to explain
why each piece was chosen over the alternatives, and then extend the project live. That is only
possible in an ecosystem I know.

I have never worked with PHP. The frontend scaffold is already React with TypeScript.

## Options considered

1. **PHP with Symfony**: the stack the assignment advises and the team uses. A full plan for it
   existed. But I have never worked with PHP, so with AI writing the code I could not check it,
   and I could not own it.
2. **TypeScript with Fastify**: the framework the AI assistant recommended (schema-first, little
   magic). I have never worked with Fastify either, so it has the same ownership problem.
3. **TypeScript with Express or Hono**: also offered. They would need more of the API plumbing
   (validation, OpenAPI, error handling) put together by hand.
4. **TypeScript with NestJS**: an ecosystem I know.

## Decision

The backend is TypeScript on Node.js with NestJS 12. It lives in `backend/`, next to the
frontend in the repository root.

## Why

- **Ownership comes first.** The assignment allows "your preferred technology" when you don't
  work with PHP, and requires code you own. NestJS is the option where I can read every line,
  review what AI proposes and defend the choices in the interview.
- **An unfamiliar recommended option does not help.** Fastify may be a good fit on paper, but
  choosing it would repeat the PHP problem.
- **It is close to the team's stack in structure.** NestJS has dependency injection, modules,
  decorators and an OpenAPI generator, much as Symfony does, so reviewers used to Symfony can find
  their way around.

## Consequences

- The backend does not use the advised stack. This record, and the README, explain why.
- The same language and tooling serve the frontend and the backend.
- NestJS brings more structure (modules, providers, decorators) than a small app strictly
  needs. Where Nest ships a piece the app needs, it is used instead of hand-written code (see
  [ADR 2](0002-server-side-sessions.md)).
- The decisions that followed are TypeORM on PostgreSQL, zod schemas, and an OpenAPI schema from which the frontend generates its
  API types.
