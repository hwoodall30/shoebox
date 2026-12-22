<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	import { buttonVariants } from '#lib/components/ui/button/index.js';

	let {
		isActive = false,
		class: className,
		children,
		child,
		...restProps
	}: HTMLButtonAttributes & {
		isActive?: boolean;
		child?: Snippet<[{ props: HTMLButtonAttributes }]>;
	} = $props();

	const buttonProps = $derived({
		...restProps,
		'data-active': isActive,
		class: cn(
			buttonVariants({ variant: 'ghost' }),
			'w-full justify-start overflow-hidden data-[active=true]:bg-accent data-[active=true]:font-medium group-data-[collapsible=icon]/sidebar:group-data-[state=collapsed]/sidebar:justify-center group-data-[collapsible=icon]/sidebar:group-data-[state=collapsed]/sidebar:[&>span]:hidden',
			className
		)
	});
</script>

{#if child}
	{@render child({ props: buttonProps })}
{:else}
	<button type="button" {...buttonProps}>{@render children?.()}</button>
{/if}
