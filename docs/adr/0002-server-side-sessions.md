# 2. Server-side sessions instead of a stateless JWT

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

The assignment asks for cookie-based auth (register, login, logout), with no tokens in
`localStorage` and CSRF protection as a bonus. It also says: "Build exactly what's listed —
nothing more. No extra features, no over-engineering", and that the project will be extended
live in the interview, so every piece of code has to be defensible.

The frontend is a React app on `http://localhost:5173`. It calls `/api` through the Vite proxy,
so the browser sees one origin, and cookies need no CORS setup.

The plan so far was a stateless JWT in an `HttpOnly` cookie, with the cookie handling and the
guard written by hand. With it, logout only clears the cookie: the token stays valid until it
expires.

NestJS 12 turns out to ship an official package, `@nestjs/authentication`. It has a
global guard, `@Public()`, `@CurrentUser()`, a password hasher, server-side sessions in a cookie,
and a test suite for the stores an app writes for it.

## Stateless JWT compared with server-side sessions

|                                   | Stateless JWT in a cookie                                      | Server-side session                                        |
| --------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| What the cookie holds             | The signed token itself: the user's id and an expiry           | A random token; the session lives in the database          |
| State on the server               | None                                                           | One row per session in a database table                    |
| Checking a request                | Verify the signature, no database read                         | Read the session and the user from the database            |
| Logout                            | Clears the cookie; a copied token stays valid until it expires | Deletes the session; a copied cookie stops working at once |
| Ending a session early (theft)    | Needs a list of revoked tokens, which is state again           | Delete the row                                             |
| Ending a session after inactivity | Not possible without state, only a fixed expiry                | Built in: after 1 day idle, 7 days at most                 |
| Several backend instances         | Each instance needs only the signing key                       | All instances share the session store                      |
| Secret to protect                 | The signing key: whoever has it can forge a token for any user | None: the database stores only a hash of each token        |
| Suited to                         | Clients without cookies, several services trusting one token   | A browser app on one origin                                |
| What I would write myself         | Cookie handling, guard and decorators                          | A storage adapter, checked by the package's contract tests |

## Decision

I choose server-side sessions from `@nestjs/authentication`.

- **Logout really ends the session.** The row is deleted, so a copy of the cookie stops
  working at once. A stateless JWT can only do this with a list of revoked tokens, and that list
  is state again.
- **The framework does the security-sensitive work, and I write less.** The package prevents
  session fixation and sign-in from other origins, stores only a hash of each token and handles
  expiry.
- **Being stateless buys nothing here.** The backend runs as one instance next to a Postgres
  database it already needs. Refresh tokens would need a table as well.
- **It fits the app.** A browser app on one origin is what cookie sessions are designed for.
  CSRF is covered by `SameSite=Lax` and the package's origin checks. Nest 12's
  `app.enableCsrfProtection()` is planned for the bonus.

## Consequences

- Every authenticated request reads the session and the user from the database. The package `@nestjs/authentication`
  records activity at most once a minute.
- The application owns a sessions table, its migration and a session store on TypeORM, as
  [Keep sessions and tokens in your database](https://docs.nestjs.com/security/authentication#keep-sessions-and-tokens-in-your-database)
  shows. The [store contract](https://docs.nestjs.com/security/authentication#the-store-contract)
  has six methods, two of which the app does not need (listing and ending all sessions of a
  user), and fields for features the app does not use (second factor, metadata).
- The session's user id cannot be a foreign key to users: the contract is generic, and its test
  suite uses user ids that do not exist. The app has no account deletion, so in practice no
  session is left without its user.
- The store has to delete expired sessions itself, for example whenever a new one is created.
- The cookie is always `Secure`, which browsers accept from `http://localhost`. It is called
  `sid`, not `__Host-sid` as the package names it by default: Safari drops `__Host-` cookies on
  `http://localhost` ([WebKit bug 232088](https://bugs.webkit.org/show_bug.cgi?id=232088)). The
  prefix would only keep sibling subdomains from setting the cookie, which matters for no app on
  localhost.
- The Vite proxy must not set `changeOrigin`. Otherwise `Host` and `Origin` disagree, and sign-in
  is refused as cross-origin.
- The application depends on `@nestjs/authentication` 1.0.0, a young package, although it is the official one.

## References

- [Authentication](https://docs.nestjs.com/security/authentication), section "Keep sessions and
  tokens in your database"
- [Encryption and hashing](https://docs.nestjs.com/security/encryption-and-hashing)
- [REST API with JWT authentication](https://docs.nestjs.com/tutorials/rest-api-jwt-authentication)
