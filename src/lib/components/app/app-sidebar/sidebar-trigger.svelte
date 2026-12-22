<script lang="ts">
	import PanelLeft from '@lucide/svelte/icons/panel-left';
	import { Button, type ButtonProps } from '#lib/components/ui/button/index.js';
	import { useSidebar } from './sidebar-context.svelte.js';

	let {
		children,
		onclick,
		...restProps
	}: Omit<ButtonProps, 'onclick'> & { onclick?: (event: MouseEvent) => void } = $props();
	const sidebar = useSidebar();
</script>

<Button
	variant="ghost"
	size="icon"
	aria-label="Toggle sidebar"
	aria-expanded={sidebar.isMobile ? sidebar.openMobile : sidebar.open}
	aria-controls={sidebar.id}
	{...restProps}
	onclick={(event) => {
		onclick?.(event);
		if (event.defaultPrevented) return;
		sidebar.trigger = event.currentTarget;
		sidebar.toggle();
	}}
>
	{#if children}{@render children()}{:else}<PanelLeft />{/if}
</Button>
