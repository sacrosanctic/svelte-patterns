<script lang="ts">
	import { page } from '$app/state'

	import { deepMerge, MetaTags } from 'svelte-meta-tags'
</script>

<MetaTags {...deepMerge(page.data.baseMetaTags, page.data.pageMetaTags)} />
