# 3. Todo keys from a per-user counter, with a row lock on the user

- **Status:** Accepted
- **Date:** 2026-12-17

## Context

The assignment sets the rules for todo keys:

> Each todo gets a Jira-like key (e.g. `ZEN00001`): prefix and digit count are set in backend
> config. Keys are per user, sequential, unique and never reused. Generate them in application
> code: no DB auto-increment, sequences, triggers or stored procedures.

Each user has a counter: how many todos they have ever created. Creating a todo reads the
counter, adds one in application code, formats the key from that number, saves the counter and
inserts the todo, all in one transaction. Deleting a todo never lowers the counter, so a key is
never reused. A unique constraint on (user, key) stops a duplicate key in any case.

Two todos created by the same user at the same moment can read the same counter. Saving the counter does lock the user's row, so the second transaction already waits there for
the first one to commit, but by then it has read the old counter. Both compute the same key, and
the second insert breaks the unique constraint.

This needs one user sending two create requests at once: a double click, two tabs, a retry after a timeout, or any other client of the API.
The API is a deliverable of its own, documented by its
OpenAPI schema, so clients other than the frontend are in scope. Create requests of different users never
collide, because keys are per user.

## Options

|                            | Row lock on the user (`SELECT … FOR UPDATE`) | Increment in SQL (`UPDATE … SET n = n + 1 RETURNING`) | Serializable or version column + retry | No lock, unique constraint only |
| -------------------------- | -------------------------------------------- | ----------------------------------------------------- | -------------------------------------- | ------------------------------- |
| Two creates at once        | Both succeed, the second waits               | Both succeed, the second waits                        | Both succeed after a retry             | The second fails with 500       |
| Key made in app code       | Yes                                          | The number is computed by the database                | Yes                                    | Yes                             |
| What I would write and own | The lock                                     | The query                                             | Retry logic and new column             | Nothing extra                   |

## Decision

The create transaction reads the user's row with `SELECT … FOR UPDATE`, then computes the next
number in application code, saves the counter and inserts the todo.

- **Two creates that overlap must both succeed.** Without a lock the second concurrent create fails with a 500, although the
  request was valid. A 500 says the server failed, and the client cannot tell whether the todo
  was created or whether it is safe to send the request again. Now concurrent creates succeeds with 200.
- **The lock costs almost nothing new.** Saving the counter locks the user's row anyway, so a
  second create of the same user already waits for the first. Locking on the read only moves that
  wait before the counter is read, so the second create sees the first one's number.
- **The arithmetic stays in application code**, as the assignment asks. The database only locks
  the row and stores the result. The SQL increment would be just as safe, but it leaves the
  counting to the database.
- **It is the smallest correct option.** It needs no retry loop and no new column.

## Consequences

- Creates of one user run one after another: each waits until the previous one commits. For a
  todo list this is not noticeable. Creates of different users never wait for each other.
- Each create locks a single row, so two creates cannot deadlock.
- The lock is held until the transaction commits, so the transaction has to stay short: nothing
  slow, such as a call to another service, may run inside it.
- The unique constraint stays as a safety net. If it ever fails, that is a bug, so a 500 logged
  as an error is the right answer.

## References

- PostgreSQL: [Read Committed isolation level](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED)
- PostgreSQL: [Row-level locks](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS)
