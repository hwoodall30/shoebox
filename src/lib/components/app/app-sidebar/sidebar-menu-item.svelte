<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	let { class: className, children, ...restProps }: HTMLAttributes<HTMLElement> = $props();
</script>

<li class={cn('relative', className)} {...restProps}>{@render children?.()}</li>
