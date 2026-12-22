<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<header
	class={cn(
		'sticky top-0 flex h-16 items-center border-b bg-background/20 px-4 backdrop-blur-lg md:px-8',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</header>
