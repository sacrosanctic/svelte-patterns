<script lang="ts">
	import type { Snippet } from 'svelte'

	// the ::svelte leaf itself shows nothing: the svelte-leaf vite plugin swaps
	// it for a src= code fence, which renders the file's code. this component
	// exists so the mdsvex editor tools resolve the directive
	let {
		children,
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
		src,
	}: {
		children?: Snippet
		/** the leaf's src arg, in the editor's generated usage; the vite
		 * pre-transform swaps the leaf for a fence before this renders */
		src?: string
	} = $props()
</script>

{@render children?.()}
