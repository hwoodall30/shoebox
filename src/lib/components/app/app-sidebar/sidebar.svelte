<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import { provideSidebarRoot } from './sidebar-root-context.js';
	import { cn } from '#lib/utils.js';
	import { useSidebar } from './sidebar-context.svelte.js';

	let {
		collapsible = 'offcanvas',
		class: className,
		children,
		...restProps
	}: HTMLAttributes<HTMLElement> & { collapsible?: 'offcanvas' | 'icon' | 'none' } = $props();
	const sidebar = useSidebar();
	let railTarget = $state<HTMLDivElement | null>(null);
	provideSidebarRoot({
		get railTarget() {
			return railTarget;
		}
	});
	$effect(() => {
		if (!sidebar.isMobile || collapsible === 'none') sidebar.setOpenMobile(false);
	});
</script>

{#if sidebar.isMobile && collapsible !== 'none'}
	<!-- Keep the content column in the second grid track while the sidebar is portalled. -->
	<div aria-hidden="true"></div>
	<Sheet.Root bind:open={sidebar.openMobile}>
		<Sheet.Content
			id={sidebar.id}
			side="left"
			data-mobile="true"
			class={cn(
				'group/sidebar w-(--sidebar-width-mobile) max-w-[calc(100vw-2rem)] gap-0 bg-muted p-0 text-foreground data-[side=left]:w-(--sidebar-width-mobile) motion-reduce:animate-none motion-reduce:transition-none',
				className
			)}
			portalProps={{ to: sidebar.container ?? undefined }}
			onCloseAutoFocus={(event) => {
				event.preventDefault();
				sidebar.trigger?.focus();
			}}
		>
			<Sheet.Header class="sr-only">
				<Sheet.Title>Navigation</Sheet.Title>
				<Sheet.Description>Application navigation menu</Sheet.Description>
			</Sheet.Header>
			<div class="flex min-h-0 flex-1 flex-col" {...restProps}>
				{@render children?.()}
			</div>
		</Sheet.Content>
	</Sheet.Root>
{:else}
	<aside
		id={sidebar.id}
		data-slot="sidebar"
		data-state={sidebar.state}
		data-collapsible={collapsible}
		class={cn(
			'sidebar-desktop group/sidebar min-w-0 border-r bg-muted',
			collapsible === 'offcanvas' && !sidebar.open && 'border-r-0',
			className
		)}
		{...restProps}
	>
		<div class="sticky top-0 z-20 h-svh">
			<div class="sidebar-clip h-full" inert={collapsible === 'offcanvas' && !sidebar.open}>
				<div class="sidebar-inner grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
					{@render children?.()}
				</div>
			</div>
			<div bind:this={railTarget} class="absolute inset-y-0 right-0 w-0"></div>
		</div>
	</aside>
{/if}

<style>
	.sidebar-clip {
		overflow: clip;
	}
	.sidebar-inner {
		transition: visibility 200ms;
	}
	.sidebar-desktop[data-state='collapsed'][data-collapsible='offcanvas'] .sidebar-inner {
		visibility: hidden;
	}
	@media (min-width: 768px) {
		.sidebar-desktop[data-collapsible='offcanvas'] .sidebar-inner {
			width: var(--sidebar-width);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sidebar-inner {
			transition: none;
		}
	}
</style>
