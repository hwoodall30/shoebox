# Feature Pattern

## Scope and current state

This is the target structure for new features. Remote functions and async components are enabled in the SvelteKit plugin in `vite.config.ts`. The local result helper exists at `src/lib/helpers/attempt.ts`; the feature files below are illustrative and must be created as needed.

Authentication is not implemented. Before changing auth, protecting a route, or accessing user-owned data, read [auth-pattern.md](auth-pattern.md). That document owns session handling and authorization; this document owns feature data flow and UI state.

## Feature layers

1. **Remote functions** validate input and perform server reads and mutations.
2. **Route page** (`+page.svelte`) is a thin entry point: imports, route metadata or static header when needed, and a `<svelte:boundary>` with pending and failed snippets around its child page component.
3. **Page component** (`_components/<feature>-page.svelte`) owns route-dependent lookups, initial data, state setup, and page rendering inside that boundary. It awaits initial remote data and seeds route state when needed.
4. **Route store**, when shared editable state is needed, lives in `_store/<feature>.svelte.ts` and is provided through Svelte context.

Page data flows through remote functions. Reserve server layout loads for the auth layout's minimal client session projection, as described in the auth pattern.

```text
src/lib/
  remote-functions/<feature>.remote.ts
  server/<feature>.ts                    # server-only persistence/service code
  types/<feature>.ts                     # shared types and default factories
src/routes/<feature>/
  +page.svelte
  _components/<feature>-page.svelte
  _store/<feature>.svelte.ts             # only when needed
```

Place protected features beneath `(authenticated)/` following the auth pattern. A route group alone provides no security.

## Component colocation

Choose a component’s home by its responsibility:

- `src/lib/components/ui/` holds shadcn base primitives.
- `src/lib/components/app/` holds reusable app-level UI, such as data tables, sidebars, page wrappers, theme controls, category badges, and composable domain inputs. These components belong here even when initially used by only one page; current consumer count alone does not determine placement.
- Route `_components/` folders hold page implementations and UI tied to a specific page or feature workflow. For example, the budget detail page, its purchase management table with budget-specific actions, and its category review belong with the budget detail route. A reusable data-table abstraction belongs in `lib/components/app/`.

For route components, use `_components/` at the deepest route directory containing all consuming pages and layouts, including use through child components. This is their nearest common route ancestor:

- A page component and its page-specific supporting UI live beside `+page.svelte` in `_components/`.
- Feature components shared by multiple routes live in their nearest common ancestor’s `_components/`. For example, the form shared by `budgets/new` and `budgets/[id]/edit` belongs in `budgets/_components/`.
- `src/routes/(authenticated)/_components/` holds the logged-in layout's components, such as the app sidebar and its navigation, and the home page.
- `src/routes/_components/` holds route-specific compositions shared across route branches. For example, the budget list used by a public page and an authenticated one belongs here.

Use relative imports for colocated route components and the configured library alias for reusable app components. Keep local component folders and `index.ts` exports when moving them. Reassess placement when a component’s responsibility or route consumers change.

## Remote functions and results

Use one `<feature>.remote.ts` per feature. Use `query` for reads, `command` for programmatic mutations, and `form` for form submissions. Validate client input with a supported Standard Schema implementation; no schema package has been selected or installed yet. Keep persistence and reusable server logic in `$lib/server/`.

Use `attempt` from `$lib/helpers/attempt` for recoverable query and command operation results. Before implementing operation wrappers, public error messages, or client mutation handling, read [attempt-pattern.md](attempt-pattern.md). It owns the helper contract, limitations, and recovery rules.

Forms retain SvelteKit's validation and submission contract. Apply `attempt` only to their underlying operation when useful; perform validation feedback and success redirects afterward. Authentication and authorization follow [auth-pattern.md](auth-pattern.md#protected-remote-functions).

### Guarded queries

When implementing authenticated reads, create a reusable higher-order query-handler function, `guardQuery`, in `$lib/server/remote-guards.ts`. This helper is implemented with the auth setup.

Keep SvelteKit's `query(schema, handler)` declaration in the `.remote.ts` file and wrap its handler with `guardQuery`. The wrapper resolves the authenticated user on every invocation using the server-only `requireUser()` contract from the auth pattern, then passes validated params and the verified user to the handler. Preserve inferred input and return types with generics. Resolve request identity inside the callback, never at module initialization.

```ts
// Illustrative declaration after the schema, guard, and service exist.
export const getWidget = query(
	GetWidgetSchema,
	guardQuery(async (params, user) => {
		await requireWidgetAccess(user.id, params.widgetId);

		const result = await attempt<string, Widget>(() => readWidgetForUser(user.id, params.widgetId));

		if (result.error !== null) {
			return { data: null, error: 'Unable to load widget.' } as const;
		}

		return result;
	})
);
```

Use the guard for every query requiring a signed-in user; deliberately public queries use a plain handler. The guard owns authentication, while the handler and service own resource-specific authorization and user-scoped access. Keep both checks outside `attempt`. The guard must let framework errors and redirects propagate and must preserve the handler's return value rather than wrapping the whole handler in `attempt`. Commands and forms still enforce authentication independently; a query guard does not protect mutations.

## Route boundary and initial data

Every application `+page.svelte` must enclose its child page component in `<svelte:boundary>` with both `pending` and `failed` snippets, including pages backed by synchronous context or sample data. Pending UI only appears when descendants actually suspend; keep synchronous data synchronous.

Keep route parameter reads, entity lookups, context access, editable state setup, keyed rendering, and missing-entity UI in the child page component so the boundary encloses their execution. A missing entity is an explicit page state, separate from the boundary’s failure UI. A shared form can serve directly as the child for a simple create page. Preserve reactive parameter handling and keys when extracting existing page logic.

The failed snippet must show a safe, feature-specific message and a retry control that calls `reset`. Keep event-handler operation failures in the handler, as described below. Svelte boundaries handle client rendering failures; server rendering failures use SvelteKit’s error handling.

Keep the initial `await` in the child page component so the route boundary encloses it. Use existing UI components or simple markup for pending, failed, and empty states; skeleton and toast components are not established dependencies here.

```svelte
<!-- src/routes/widgets/+page.svelte; illustrative feature -->
<script lang="ts">
	import WidgetsPage from './_components/widgets-page.svelte';
</script>

<svelte:boundary>
	<WidgetsPage />

	{#snippet pending()}
		<p>Loading widgets...</p>
	{/snippet}

	{#snippet failed(error, reset)}
		<p>Unable to load widgets.</p>
		<button onclick={reset}>Try again</button>
	{/snippet}
</svelte:boundary>
```

In the child component, await the query and inspect `result.error !== null` before using `result.data`. For an operation failure, throw `new Error(result.error)` to reach the boundary's failed UI. Fetch independent initial data with `Promise.all`. Render an explicit empty state for successful empty results.

Treat later mutation failures in the event handler: display a safe message and clear the saving flag in `finally`. Handle both returned failures and rejected calls. Boundaries do not handle errors from event handlers. After success, refresh affected queries and reconcile any editable store with the saved result.

### Verification

Before finishing a page change, check every affected `+page.svelte` for a child component enclosed by a boundary with pending and failed snippets. Confirm route lookups and initial awaits execute in that child, failures have a retry control, missing entities retain their explicit UI, and parameter changes still update the page. Run Svelte checks and relevant route tests.

## Stores and context

Use a class in a `*.svelte.ts` file for shared editable route state:

- `$state` fields hold editable values, initialized by a default factory where appropriate.
- `$derived` fields hold computed values.
- Methods apply state replacements or domain edits.
- `set<Name>StoreContext()` creates the store with `setContext`; `get<Name>StoreContext()` retrieves it with `getContext`. Use a module-level `Symbol` as the key.

Create context synchronously before the first `await`, then seed the store after successful loading. Child sections can read and bind to the shared store. Simple list pages can render query data directly without a store.

Create each store per component tree, including during SSR; keep mutable user state out of module-level singleton instances. Create app-wide stores only for state actually shared across routes. Future auth UI receives a minimal user projection from the protected layout; server credentials and tokens stay on the server.

When route parameters change, ensure the query and editable state follow the new entity, using a keyed component or reactive data flow. Initialization alone must not leave the previous entity's data visible.
