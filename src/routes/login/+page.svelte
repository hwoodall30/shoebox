<script lang="ts">
	import LoginPage from './_components/login-page.svelte';
</script>

<svelte:head>
	<title>Sign in · Shoebox</title>
	<meta name="description" content="Sign in to Shoebox." />
</svelte:head>

<svelte:boundary>
	<LoginPage />

	{#snippet pending()}
		<p>Loading sign-in...</p>
	{/snippet}

	<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -- Show a safe message instead of the rendering error. -->
	{#snippet failed(error, reset)}
		<div>
			<p>Unable to load sign-in.</p>
			<button onclick={reset}>Try again</button>
		</div>
	{/snippet}
</svelte:boundary>
