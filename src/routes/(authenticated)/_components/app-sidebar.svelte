<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import NavMain from './nav-main.svelte';
	import { navItems } from './nav-items.js';

	let {
		ref = $bindable(null),
		...restProps
	}: Omit<ComponentProps<typeof Sidebar.Root>, 'children'> = $props();
	const sidebar = Sidebar.useSidebar();

	// The collapsed desktop sidebar is only moved off-screen, so keep it out of the tab order.
	// The rail stays interactive because it reopens the sidebar.
	const hidden = $derived(!sidebar.isMobile && !sidebar.open);
</script>

<Sidebar.Root bind:ref variant="floating" {...restProps}>
	<Sidebar.Header inert={hidden}>
		<span class="p-2 font-semibold">Shoebox</span>
	</Sidebar.Header>
	<Sidebar.Content inert={hidden}>
		<Sidebar.Group>
			<nav aria-label="Main">
				<NavMain items={navItems} />
			</nav>
		</Sidebar.Group>
	</Sidebar.Content>
	<Sidebar.Rail />
</Sidebar.Root>
