<script lang="ts">
	import favicon from '#lib/assets/favicon.svg'
	import Navbar from '#lib/navbar/navbar.svelte'
	import SearchDialog from '#lib/search/search-dialog.svelte'

	import Agentation from './agentation.svelte'
	import Metatags from './Metatags.svelte'

	import { ModeWatcher } from 'mode-watcher'
	import '@twinkleplop/theme-github'
	import './layout.css'

	let { children } = $props()
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<noscript>
		<style>
			/* controls that only work with scripting hide without it */
			.js-only {
				display: none;
			}
		</style>
	</noscript>
</svelte:head>

<Agentation />
<ModeWatcher />
<Navbar />
<SearchDialog />
<Metatags />

{@render children()}
