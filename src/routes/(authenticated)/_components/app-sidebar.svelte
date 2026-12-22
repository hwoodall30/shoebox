<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import NavMain from './nav-main.svelte';
	import NavUser from './nav-user.svelte';
	import { navItems } from './nav-items.js';

	let {
		ref = $bindable(null),
		user,
		...restProps
	}: Omit<ComponentProps<typeof Sidebar.Root>, 'children'> &
		ComponentProps<typeof NavUser> = $props();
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
	<Sidebar.Footer inert={hidden}>
		<NavUser {user} />
	</Sidebar.Footer>
	<Sidebar.Rail />
</Sidebar.Root>
