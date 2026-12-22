<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<div
	class={cn('grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr]', className)}
	{...restProps}
>
	{@render children?.()}
</div>
