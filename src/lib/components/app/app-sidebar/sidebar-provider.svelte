<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	import { provideSidebar, SidebarState } from './sidebar-context.svelte.js';

	let {
		open = $bindable(true),
		onOpenChange,
		class: className,
		children,
		...restProps
	}: HTMLAttributes<HTMLDivElement> & {
		open?: boolean;
		onOpenChange?: (open: boolean) => void;
	} = $props();
	const id = $props.id();
	const sidebar = provideSidebar(
		new SidebarState(
			() => open,
			(value) => {
				open = value;
				onOpenChange?.(value);
			},
			`${id}-sidebar`
		)
	);

	function handleKeydown(event: KeyboardEvent) {
		if (event.key.toLowerCase() === 'b' && (event.metaKey || event.ctrlKey)) {
			event.preventDefault();
			sidebar.toggle();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />
<div
	bind:this={sidebar.container}
	data-slot="sidebar-provider"
	class={cn('sidebar-provider grid', className)}
	{...restProps}
>
	{@render children?.()}
</div>

<style>
	.sidebar-provider {
		--sidebar-width: 16rem;
		--sidebar-width-mobile: 18rem;
		--sidebar-width-icon: 3rem;
		grid-template-columns: 0 minmax(0, 1fr);
	}
	.sidebar-provider:has(> :global([data-collapsible='none'])) {
		grid-template-columns: 6rem minmax(0, 1fr);
	}
	@media (min-width: 768px) {
		.sidebar-provider {
			grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
			transition: grid-template-columns 200ms ease-in-out;
		}
		.sidebar-provider:has(> :global([data-state='collapsed'][data-collapsible='offcanvas'])) {
			grid-template-columns: 0 minmax(0, 1fr);
		}
		.sidebar-provider:has(> :global([data-state='collapsed'][data-collapsible='icon'])) {
			grid-template-columns: var(--sidebar-width-icon) minmax(0, 1fr);
		}
		.sidebar-provider:has(> :global([data-collapsible='none'])) {
			grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sidebar-provider {
			transition: none;
		}
	}
</style>
