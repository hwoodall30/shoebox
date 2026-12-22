<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import * as Collapsible from '#lib/components/ui/collapsible/index.js';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import type { NavItem } from './nav-items.js';

	let { items }: { items: NavItem[] } = $props();
	const sidebar = Sidebar.useSidebar();

	const isCurrent = (route?: string) => route !== undefined && page.route.id === route;
	const closeMobile = () => sidebar.setOpenMobile(false);
</script>

<Sidebar.Menu>
	{#each items as item (item.title)}
		{#if item.items}
			<Collapsible.Root
				open={item.items.some(({ route }) => isCurrent(route))}
				class="group/collapsible"
			>
				<Sidebar.MenuItem>
					<Collapsible.Trigger>
						{#snippet child({ props })}
							<Sidebar.MenuButton {...props}>
								<item.icon />
								<span>{item.title}</span>
								<ChevronRightIcon
									class="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90 motion-reduce:transition-none"
								/>
							</Sidebar.MenuButton>
						{/snippet}
					</Collapsible.Trigger>
					<Collapsible.Content>
						<Sidebar.MenuSub>
							{#each item.items as link (link.title)}
								<Sidebar.MenuSubItem>
									<Sidebar.MenuSubButton
										href={link.route ? resolve(link.route) : '#'}
										isActive={isCurrent(link.route)}
										aria-current={isCurrent(link.route) ? 'page' : undefined}
										onclick={closeMobile}
									>
										<span>{link.title}</span>
									</Sidebar.MenuSubButton>
								</Sidebar.MenuSubItem>
							{/each}
						</Sidebar.MenuSub>
					</Collapsible.Content>
				</Sidebar.MenuItem>
			</Collapsible.Root>
		{:else}
			<Sidebar.MenuItem>
				<Sidebar.MenuButton isActive={isCurrent(item.route)} onclick={closeMobile}>
					{#snippet child({ props })}
						<a
							href={item.route ? resolve(item.route) : '#'}
							aria-current={isCurrent(item.route) ? 'page' : undefined}
							{...props}
						>
							<item.icon />
							<span>{item.title}</span>
						</a>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		{/if}
	{/each}
</Sidebar.Menu>
