<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import { AppHeader } from '#lib/components/app/app-header/index.js';
	import { ModeToggle } from '#lib/components/app/mode-toggle/index.js';
	import AppSidebar from './_components/app-sidebar.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<Sidebar.Provider>
	<AppSidebar user={data.user} />
	<Sidebar.Inset class="grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr]">
		<AppHeader class="flex gap-5">
			<Sidebar.Trigger />
			<ModeToggle class="ml-auto" />
		</AppHeader>
		<div class="grid grid-cols-[minmax(0,1fr)] p-4 md:p-8">
			{@render children()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
