# Application layout

Read this before changing document sizing, root layout structure, page fill behavior,
or which element scrolls. This guide explains the height model; sidebar interaction
APIs belong to the sidebar components.

## Layout contract

The document provides a viewport-sized minimum. Nested grids stretch the application
and distribute the remaining space below the header. Main content stays in normal
document flow: short pages fill the available space, and long pages grow the document.
The inset, content element, and page wrapper need no explicit viewport heights.

This is a minimum-height layout, not a viewport-height box with internal main scrolling.
The sidebar's independently scrolling navigation has a separate height constraint.

## Document foundation: `src/app.html`

Keep these sizing classes when reconstructing the template (other attributes and theme
classes are omitted here):

```html
<html lang="en" class="h-full">
	<head>
		<!-- SvelteKit head placeholders and metadata -->
	</head>
	<body class="grid min-h-full">
		<div style="display: contents">%sveltekit.body%</div>
	</body>
</html>
```

- `html.h-full` sets the root height to 100% of the initial containing block, anchoring
  the body's percentage minimum height.
- `body.min-h-full` establishes at least that height while allowing the body to grow
  with content. A fixed body height is unnecessary.
- `body.grid` creates a grid whose single application row fills spare vertical space.
  Default grid alignment stretches the application element within that row.
- `display: contents` keeps SvelteKit's wrapper from creating an intervening layout
  box. The layout's outer element participates in the body grid directly.

The distinction matters: this establishes a minimum and stretches grid items. It does
not create a general chain of definite percentage heights for arbitrary descendants.
Adding `h-full` at every level is unnecessary and can fail when a parent has only a
minimum height.

## Root and authenticated layouts

| File                                                        | Responsibility                                                        |
| ----------------------------------------------------------- | --------------------------------------------------------------------- |
| `src/routes/+layout.svelte`                                 | Global CSS and `ModeWatcher` only. Adds no layout elements.           |
| `src/routes/(authenticated)/+layout.svelte`                 | Composes the sidebar, inset, header, and content element.             |
| `src/routes/(authenticated)/_components/app-sidebar.svelte` | The floating sidebar. `nav-main.svelte` renders its collapsible menu. |
| `src/routes/(authenticated)/_components/nav-items.ts`       | Navigation data. Items without a `route` are placeholders.            |
| `src/lib/components/ui/sidebar/`                            | shadcn-svelte sidebar primitives.                                     |
| `src/lib/components/app/app-header/app-header.svelte`       | Sticky application header.                                            |

Pages outside `(authenticated)` get no sidebar or header; their outer element is the
body grid's item. The group name does not protect routes; see
[auth-pattern.md](auth-pattern.md).

The authenticated layout is:

```svelte
<Sidebar.Provider>
	<AppSidebar />
	<Sidebar.Inset class="grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr]">
		<AppHeader class="flex gap-5"><!-- Trigger and actions --></AppHeader>
		<div class="grid grid-cols-[minmax(0,1fr)] p-4 md:p-8">
			{@render children()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
```

`Sidebar.Provider` is a flex row with `min-h-svh`. On desktop the sidebar panel is
`fixed`, and an in-flow gap element reserves its width; collapsing animates the gap to
zero and moves the panel off-screen. On mobile the sidebar is a sheet and reserves no
width.

`Sidebar.Inset` renders the page's `<main>` element, following shadcn, so use a `<div>`
for page content and do not add another `<main>`. The header sits inside `<main>` and
therefore has no `banner` role.

The inset is a flex column by default. The grid classes passed to it are required: in
its rows, `auto` accommodates the header and `1fr` gives the remaining height to the
content element. The header's `h-20` is a size choice, not a requirement to calculate a
content height.

The content element's grid then stretches its page child into the available area. Svelte
components, snippets, and boundaries do not add wrapper elements of their own.
Any actual intervening DOM wrapper must also participate in distributing space.

Horizontally, the inset is a flex item, so `min-w-0` is what lets it shrink to the width
beside the sidebar when content is wide.

The inset and content element also declare `grid-cols-[minmax(0,1fr)]`. A grid without
an explicit column gets an `auto` one, and its items keep `min-width: auto`: a long
unbroken line (a name, a URL, a `truncate`d title) then sets the column's minimum width
and pushes the document sideways instead of truncating. A `minmax(0,1fr)` column drops
that minimum. Give any new layout grid that holds page content the same column.
`tests/layout.e2e.ts` checks this for page and header content. Wide tables still need an
`overflow-x-auto` wrapper; grid sizing does not shrink their contents.

## Pages that fill or center

Give a page a single root element and let the content grid stretch it. To center content
in the area beneath the header:

```svelte
<!-- Route page component, rendered inside the content element -->
<div class="grid place-items-center">
	<div>
		<h1>Page title</h1>
		<p>Page content</p>
	</div>
</div>
```

This needs neither `h-full` nor `flex-1`. The content element's padding surrounds the stretched
page; equal padding preserves the center. Several direct children create several
grid items, so use one page wrapper when they should share one fill area.

## Scrolling and height boundaries

Keep the document as main content's scroll container. The header's `sticky top-0`
retains its space in the layout while keeping it at the top during document scrolling.
Keep ancestor overflow settings compatible with document scrolling; an ancestor with
`overflow-auto`, `overflow-scroll`, or `overflow-hidden` can change sticky behavior.

The content row can grow when content needs more height. Adding `overflow-auto` to it
alone does not constrain it. A constrained application height plus a shrinkable row
such as `minmax(0,1fr)` would establish a different model with independent main scrolling.
Preserve document scrolling unless that change is explicitly requested.

The sidebar is the exception: its fixed container uses `h-svh`, and `Sidebar.Content`
scrolls within it. That constraint serves navigation scrolling; it is not needed to make
the content element fill its column.

The percentage foundation does not promise to track the mobile browser's visible
area throughout toolbar animations. `svh` remains stable at the small viewport height;
`dvh` follows toolbar changes. Treat those as separate sidebar decisions rather than
adding viewport heights throughout the page layout.

## Verification after layout changes

Check a short page fills the area below the header, and a tall page scrolls the
document with the header sticky. Check a centered page at desktop and mobile widths,
and confirm a wide table scrolls within its own wrapper. Keep the sidebar navigation's
scrolling separate from main. Run `bun run check` and relevant browser tests for
runtime layout changes. `tests/layout.e2e.ts` covers fill, sticky, and sideways overflow;
`tests/sidebar.e2e.ts` covers the sidebar.
