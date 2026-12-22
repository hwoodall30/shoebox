<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<div
	class={cn(
		'flex h-20 shrink-0 items-center border-b px-4 group-data-[mobile=true]/sidebar:h-auto group-data-[mobile=true]/sidebar:min-h-12 group-data-[mobile=true]/sidebar:border-0 group-data-[mobile=true]/sidebar:p-2 group-data-[mobile=true]/sidebar:pr-14 md:px-6',
		'group-data-[collapsible=icon]/sidebar:group-data-[state=collapsed]/sidebar:px-2',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
