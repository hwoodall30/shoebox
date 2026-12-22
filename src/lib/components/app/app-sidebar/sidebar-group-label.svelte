<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<div
	class={cn(
		'text-xs font-medium text-muted-foreground group-data-[collapsible=icon]/sidebar:group-data-[state=collapsed]/sidebar:hidden',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
