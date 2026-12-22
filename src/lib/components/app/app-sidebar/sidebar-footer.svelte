<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<div
	class={cn(
		'shrink-0 px-4 group-data-[mobile=true]/sidebar:p-2 md:px-6',
		'group-data-[collapsible=icon]/sidebar:group-data-[state=collapsed]/sidebar:px-2',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
