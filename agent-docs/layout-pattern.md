# Application layout

Read this before changing document sizing, root layout structure, page fill behavior,
or which element scrolls. This guide explains the height model; sidebar interaction
APIs belong to the sidebar components.

## Layout contract

The document provides a viewport-sized minimum. Nested grids stretch the application
and distribute the remaining space below the header. Main content stays in normal
document flow: short pages fill the available space, and long pages grow the document.
The root layout, main element, and page wrapper need no explicit viewport heights.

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
  box. The root layout's outer element participates in the body grid directly.

The distinction matters: this establishes a minimum and stretches grid items. It does
not create a general chain of definite percentage heights for arbitrary descendants.
Adding `h-full` at every level is unnecessary and can fail when a parent has only a
minimum height.

## Root layout and main content

Current responsibilities are split across these files:

| File                                                         | Responsibility                                                     |
| ------------------------------------------------------------ | ------------------------------------------------------------------ |
| `src/routes/+layout.svelte`                                  | Composes the sidebar, right-hand column, header, and main element. |
| `src/lib/components/app/app-sidebar/sidebar-provider.svelte` | Outer two-column grid; sidebar state controls its first track.     |
| `src/lib/components/app/app-sidebar/sidebar-inset.svelte`    | Right-hand grid with `grid-rows-[auto_1fr]`.                       |
| `src/lib/components/app/app-header/app-header.svelte`        | Sticky application header.                                         |

The essential layout without the component wrappers is:

```svelte
<div class="grid grid-cols-[16rem_minmax(0,1fr)]">
	<aside><!-- Sidebar --></aside>
	<div class="grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr]">
		<header class="sticky top-0 h-20 border-b bg-background">Header</header>
		<main class="grid grid-cols-[minmax(0,1fr)] p-4 md:p-8">
			{@render children()}
		</main>
	</div>
</div>
```

In the application, use the existing `AppSidebar.Provider` and `AppSidebar.Inset`
instead of duplicating these wrappers. The example shows the sizing mechanics;
the provider owns responsive column widths and collapse behavior.

The outer grid stretches to the body's available minimum height. Both columns stretch
to the outer grid row's height. In the right-hand grid, `auto` accommodates the header
and `1fr` allocates remaining space to main. The current header is `h-20`; that is a
header size choice, not a requirement to calculate a main height.

`main.grid` then stretches its page child into the available content area. Svelte
components, snippets, and boundaries do not add wrapper elements of their own.
Any actual intervening DOM wrapper must also participate in distributing space.

Horizontally, `minmax(0,1fr)` lets the right column fit the remaining width even when
content is wide. `min-w-0` on the right-hand wrapper is defensive and redundant for
this specific outer track definition.

The right-hand grid and `main` also declare `grid-cols-[minmax(0,1fr)]`. A grid without
an explicit column gets an `auto` one, and its items keep `min-width: auto`: a long
unbroken line (a name, a URL, a `truncate`d title) then sets the column's minimum width
and pushes the document sideways instead of truncating. A `minmax(0,1fr)` column drops
that minimum. Give any new layout grid that holds page content the same column.
`tests/layout.e2e.ts` checks this for page and header content. Wide tables still need an
`overflow-x-auto` wrapper; grid sizing does not shrink their contents.

## Pages that fill or center

Give a page a single root element and let main's grid stretch it. To center content
in the area beneath the header:

```svelte
<!-- Route page component, rendered inside main -->
<div class="grid place-items-center">
	<div>
		<h1>Page title</h1>
		<p>Page content</p>
	</div>
</div>
```

This needs neither `h-full` nor `flex-1`. Main's padding surrounds the stretched
page; equal padding preserves the center. Several direct children create several
grid items, so use one page wrapper when they should share one fill area.

## Scrolling and height boundaries

Keep the document as main content's scroll container. The header's `sticky top-0`
retains its space in the layout while keeping it at the top during document scrolling.
Keep ancestor overflow settings compatible with document scrolling; an ancestor with
`overflow-auto`, `overflow-scroll`, or `overflow-hidden` can change sticky behavior.

Main's row can grow when content needs more height. Adding `overflow-auto` to main
alone does not constrain it. A constrained application height plus a shrinkable row
such as `minmax(0,1fr)` would establish a different model with independent main scrolling.
Preserve document scrolling unless that change is explicitly requested.

The sidebar is the exception: its current sticky inner wrapper uses `h-svh` to bound
its header, scrollable navigation, and footer. That constraint serves navigation
scrolling; it is not needed to make main fill its column. The `h-[200vh]` sidebar
content in the root layout is demo overflow content, not a layout requirement.

The percentage foundation does not promise to track the mobile browser's visible
area throughout toolbar animations. `svh` remains stable at the small viewport height;
`dvh` follows toolbar changes. Treat those as separate sidebar decisions rather than
adding viewport heights throughout the page layout.

## Verification after layout changes

Check a short page fills the area below the header, and a tall page scrolls the
document with the header sticky. Check a centered page at desktop and mobile widths,
and confirm a wide table scrolls within its own wrapper. Keep the sidebar navigation's
scrolling separate from main. Run `bun run check` and relevant browser tests for
runtime layout changes.
