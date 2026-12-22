<script lang="ts">
	import './layout.css';
	import { ModeWatcher } from 'mode-watcher';
	import * as AppSidebar from '#lib/components/app/app-sidebar/index.js';
	import { AppHeader } from '#lib/components/app/app-header/index.js';
	import { ModeToggle } from '#lib/components/app/mode-toggle/index.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<ModeWatcher />

<AppSidebar.Provider>
	<AppSidebar.Root>
		<AppSidebar.Header>Sidebar Header</AppSidebar.Header>
		<AppSidebar.Content>
			<div class="h-[200vh]">Sidebar Content</div>
		</AppSidebar.Content>
		<AppSidebar.Footer>Sidebar Footer</AppSidebar.Footer>
		<AppSidebar.Rail />
	</AppSidebar.Root>
	<AppSidebar.Inset>
		<AppHeader class="flex gap-5">
			<AppSidebar.Trigger />Header
			<ModeToggle class="ml-auto" />
		</AppHeader>
		<main class="grid grid-cols-[minmax(0,1fr)] p-4 md:p-8">
			{@render children()}
		</main>
	</AppSidebar.Inset>
</AppSidebar.Provider>
