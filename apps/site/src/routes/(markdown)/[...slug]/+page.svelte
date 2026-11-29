<script lang="ts">
	let { data } = $props()
</script>

<h1 id={data.md.slug}>
	<a class="header-anchor" href="#{data.md.slug}">{data.md.metadata.title}</a>
</h1>

<data.md.component />
