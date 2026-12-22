<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<div class={cn('relative flex min-w-0 flex-col gap-2 py-2', className)} {...restProps}>
	{@render children?.()}
</div>
