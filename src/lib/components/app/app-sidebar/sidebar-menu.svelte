<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<ul class={cn('flex min-w-0 flex-col gap-1', className)} {...restProps}>{@render children?.()}</ul>
