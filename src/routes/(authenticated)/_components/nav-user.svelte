<script lang="ts">
	import LogOutIcon from '@lucide/svelte/icons/log-out';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import { signOut } from '#lib/remote-functions/auth.remote.js';

	let { user }: { user: { name: string; email: string } } = $props();
</script>

<div class="min-w-0 px-2 text-sm">
	<p class="truncate font-medium">{user.name}</p>
	<p class="truncate text-xs text-muted-foreground">{user.email}</p>
</div>
{#if signOut.result?.error}
	<p role="alert" class="px-2 text-xs text-destructive">{signOut.result.error}</p>
{/if}
<form {...signOut}>
	<Sidebar.Menu>
		<Sidebar.MenuItem>
			<Sidebar.MenuButton>
				{#snippet child({ props })}
					<button {...props} type="submit" disabled={signOut.pending > 0}>
						<LogOutIcon />
						<span>Sign out</span>
					</button>
				{/snippet}
			</Sidebar.MenuButton>
		</Sidebar.MenuItem>
	</Sidebar.Menu>
</form>
