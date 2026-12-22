<script lang="ts">
	import { page } from '$app/state';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { signInWithGoogle } from '#lib/remote-functions/auth.remote.js';

	// better-auth returns here with an `error` code when Google sign-in fails or is cancelled.
	const errorMessage = $derived(
		signInWithGoogle.result?.error ??
			(page.url.searchParams.has('error') ? 'Sign-in did not complete. Please try again.' : null)
	);
</script>

<main class="grid grid-cols-[minmax(0,24rem)] place-content-center p-4">
	<Card.Root>
		<Card.Header>
			<h1 class="text-xl font-semibold">Sign in to Shoebox</h1>
			<Card.Description>Your account is created the first time you sign in.</Card.Description>
		</Card.Header>
		<Card.Content class="grid gap-4">
			{#if errorMessage}
				<Alert.Root variant="destructive">
					<Alert.Description>{errorMessage}</Alert.Description>
				</Alert.Root>
			{/if}
			<form {...signInWithGoogle}>
				<Button type="submit" class="w-full" disabled={signInWithGoogle.pending > 0}>
					Continue with Google
				</Button>
			</form>
		</Card.Content>
	</Card.Root>
</main>
