<script lang="ts">
	import { setContext } from 'svelte'
	import type { Snippet } from 'svelte'

	let { children }: { children?: Snippet } = $props()

	setContext('mdsvex-tabs-list', true)
</script>

{@render children?.()}
