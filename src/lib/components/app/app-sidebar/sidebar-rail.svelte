<script lang="ts">
	import { Portal } from 'bits-ui';
	import { useSidebarRoot } from './sidebar-root-context.js';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	import { useSidebar } from './sidebar-context.svelte.js';
	let { class: className, onclick, ...restProps }: HTMLButtonAttributes = $props();
	const sidebar = useSidebar();
	const root = useSidebarRoot();
</script>

{#if root.railTarget}
	<Portal to={root.railTarget}>
		<button
			type="button"
			data-slot="sidebar-rail"
			aria-label="Toggle sidebar"
			aria-expanded={sidebar.open}
			aria-controls={sidebar.id}
			class={cn(
				'absolute inset-y-0 hidden w-2 cursor-pointer hover:bg-border focus-visible:bg-border focus-visible:outline-2 focus-visible:outline-ring md:block',
				sidebar.open ? 'right-0' : 'left-0',
				className
			)}
			{...restProps}
			onclick={(event) => {
				onclick?.(event);
				if (!event.defaultPrevented) sidebar.toggle();
			}}
		></button>
	</Portal>
{/if}
