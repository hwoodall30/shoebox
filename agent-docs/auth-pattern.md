# Authentication Pattern

## What exists

Authentication uses [better-auth](https://www.better-auth.com) with Google as the only sign-in method, database sessions through the Drizzle adapter, and open sign-up. All data is private to one user. Payment is planned but not implemented.

| File                                           | Responsibility                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| `src/lib/server/auth.ts`                       | better-auth configuration and the `Session` and `User` types       |
| `src/lib/server/session.ts`                    | `getSession()`: verifies the current request's session             |
| `src/lib/server/remote-guards.ts`              | `requireUser`, `requireAccess`, `guardQuery`                       |
| `src/hooks.server.ts`                          | Sets `locals.session`, gates pages, serves better-auth's endpoints |
| `src/lib/remote-functions/auth.remote.ts`      | `signInWithGoogle` and `signOut` forms                             |
| `src/lib/server/db/auth-schema.ts`             | Generated auth tables; do not edit by hand                         |
| `src/routes/(authenticated)/+layout.server.ts` | The user fields the interface displays                             |

Follow [feature-pattern.md](feature-pattern.md) for remote functions, page boundaries, and stores. This document owns session verification, page protection, and authorization.

## Sessions

`getSession()` returns an `attempt` result: a session, `null` for missing, invalid, or expired credentials, or an error when verification itself failed. The hook calls it once per matched page or remote request and stores the answer in `event.locals.session`. A verification failure returns a 503 and keeps the cookies so the user can retry. Everything else reads `locals`, normally through a guard; do not verify the session again.

Sessions are cached in a signed cookie for one minute (`session.cookieCache`), which avoids a database read on most requests. A session revoked from elsewhere, or a changed user record, can therefore take up to a minute to apply in a browser. Signing out clears that browser's cache immediately. For an operation that cannot tolerate the delay, call `auth.api.getSession` with `query: { disableCookieCache: true }`.

`sveltekitCookies` must remain the last better-auth plugin; it copies cookies set by `auth.api` calls onto the SvelteKit response.

After changing better-auth plugins or fields, run `bun run auth:generate`, then `bun run db:generate`, and review the migration.

## Protecting pages

Place protected pages beneath `src/routes/(authenticated)/`. The hook redirects signed-out page requests in that group to `/login`, and signed-in requests for `/login` to `/`. Pages outside the group are public. The group name only organizes routes; the hook supplies enforcement.

Every protected page needs a `+page.server.ts` that exports a `load`, even one that does nothing:

```ts
export const load = () => {};
```

Without it, a client-side navigation may never contact the server, so the hook does not run. A file with no exports is not enough: production builds skip it.

Page redirects do not apply to remote requests, and the hook does not gate `+server.ts` endpoints outside the group. Those enforce access themselves.

## Protected remote functions

Every query, command, and form verifies identity and resource access on the server. `signInWithGoogle` and `signOut` are deliberate exceptions.

- `requireAccess()` returns a user allowed to use the product. Use it for every product feature.
- `requireUser()` returns any signed-in user. Use it for account and, later, billing operations.
- `guardQuery(handler)` applies `requireAccess()` to a query handler and passes it the user.

They are equivalent today. When payment is added, check the subscription in `requireAccess()` and redirect unpaid page requests in the hook; feature code should not change.

Use this order:

1. Validate input with the remote function's schema.
2. Resolve the user with a guard. Use `guardQuery` for queries; call `requireAccess()` in commands and forms.
3. Scope every read and write to that user's ID, inside the query itself. Treat client-provided IDs as untrusted selectors.
4. Wrap only the feature operation in `attempt`. Keep guards, SvelteKit errors, redirects, and validation outside the callback, because `attempt` would turn them into ordinary results.
5. Return a serializable success value or a safe failure message. Refresh affected queries after mutations.

```ts
// Illustrative command body; the service is a placeholder.
const user = requireAccess(); // raises 401 outside attempt

const result = await attempt<string, Widget | null>(() => updateWidget(user.id, params));
```

```ts
// Illustrative service: ownership is part of the query.
db.select()
	.from(widget)
	.where(and(eq(widget.id, id), eq(widget.userId, userId)));
```

Another user's record must look the same as one that does not exist. User-owned tables need an indexed, non-null `userId` that references `user.id` with `onDelete: 'cascade'`.

## Client behavior

Client user data supports display only. Hiding a control does not authorize an operation. Handle a 401 from a remote function by taking the user to `/login`; keep that distinct from an operation's returned `{ data, error }` result.

## Testing

`tests/fixtures.ts` provides `test`, signed in as a new user, and `signedOutTest`. Both can call `createSession()` for additional users. Google's own pages are never automated. Test every feature that stores user data with two users, confirming neither can read or change the other's records.

## Framework references

- [SvelteKit auth integration](https://svelte.dev/docs/kit/auth)
- [Remote functions and request context](https://svelte.dev/docs/kit/remote-functions)
