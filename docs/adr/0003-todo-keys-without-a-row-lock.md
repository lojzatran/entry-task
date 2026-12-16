# 3. Todo keys from a per-user counter, without a row lock

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

The assignment sets the rules for todo keys:

> Each todo gets a Jira-like key (e.g. `ZEN00001`): prefix and digit count are set in backend
> config. Keys are per user, sequential, unique and never reused. Generate them in application
> code: no DB auto-increment, sequences, triggers or stored procedures.

Each user has a counter: how many todos they have ever created. Creating a todo reads the
counter, adds one in application code, formats the key from that number, saves the counter and
inserts the todo, all in one transaction. Deleting a todo never lowers the counter, so a key is
never reused. A unique constraint on (user, key) stops a duplicate key in any case.

Two todos created by the same user at the same moment can read the same counter. Postgres in its
default isolation (Read Committed) does not make a plain read wait for another transaction. Both
then compute the same key, and the second insert breaks the unique constraint. This needs one
user sending two creates at once: a double click, two tabs, or a retry after a timeout. Creates
of different users never collide, because keys are per user.

## Options

|                            | Row lock on the user (`SELECT … FOR UPDATE`) | Serializable or version column + retry | No lock, unique constraint only |
| -------------------------- | -------------------------------------------- | -------------------------------------- | ------------------------------- |
| Two creates at once        | Both succeed, the second waits               | Both succeed after a retry             | The second fails with 500       |
| Key made in app code       | Yes                                          | Yes                                    | Yes                             |
| What I would write and own | The lock, and a test with concurrent creates | Retry logic and its tests,new column   | Nothing extra                   |

## Decision

I use no lock and rely on the unique constraint.

- **The case is almost impossible.** It needs one person to create two todos within the same
  few milliseconds, and the form can disable its submit button while it saves.
- **The data stays correct without the lock.** The constraint stops a duplicate key. The failed
  transaction rolls back together with its counter, so there is no gap, and a key is still
  never reused.
- **No over-engineering.** The assignment asks to build exactly what is listed. A lock, or retry
  logic, would be code and tests for a case that hardly happens.

## Consequences

- Two creates by the same user at the same moment end with one todo created and one 500. The
  user sees an error and tries again.
- The broken constraint is not mapped to its own status. Like any unexpected database error it is
  a 500 without details, and it is logged as an error even though nothing is broken.
- If direct API calls would be supported in the future, then we could return to this topic and think about locking mechanism.
