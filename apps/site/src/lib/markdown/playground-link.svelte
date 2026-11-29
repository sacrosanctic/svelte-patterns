<script lang="ts">
	import type { Snippet } from 'svelte'

	let { children, href }: { children?: Snippet; href: string } = $props()

	// the svelte-leaf plugin writes the url percent-encoded, to keep the args
	// of the :::tabs directive to plain words
	const url = $derived(decodeURIComponent(href))
</script>

<a href={url} target="_blank" rel="noopener noreferrer external">{@render children?.()}</a>
