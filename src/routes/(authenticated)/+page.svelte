<script lang="ts">
	import HomePage from './_components/home-page.svelte';
</script>

<svelte:head>
	<title>New project</title>
	<meta name="description" content="A new SvelteKit project." />
</svelte:head>

<svelte:boundary>
	<HomePage />

	{#snippet pending()}
		<p>Loading home...</p>
	{/snippet}

	<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -- Show a safe message instead of the rendering error. -->
	{#snippet failed(error, reset)}
		<p>Unable to load home.</p>
		<button onclick={reset}>Try again</button>
	{/snippet}
</svelte:boundary>
