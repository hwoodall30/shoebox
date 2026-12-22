<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<nav
	class={cn(
		'min-h-0 flex-1 overflow-y-auto px-4 group-data-[mobile=true]/sidebar:px-2 md:px-6',
		'group-data-[collapsible=icon]/sidebar:group-data-[state=collapsed]/sidebar:px-2',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</nav>
