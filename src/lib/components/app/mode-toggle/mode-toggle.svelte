<script lang="ts">
	import MoonIcon from '@lucide/svelte/icons/moon';
	import SunIcon from '@lucide/svelte/icons/sun';
	import { toggleMode } from 'mode-watcher';
	import { Button, type ButtonProps } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';

	let { class: className, ...props }: Omit<ButtonProps, 'children' | 'onclick' | 'href'> = $props();
</script>

<Button
	variant="outline"
	size="icon"
	class={cn('relative', className)}
	{...props}
	onclick={toggleMode}
	aria-label="Toggle theme"
>
	<SunIcon class="scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
	<MoonIcon class="absolute scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
</Button>
