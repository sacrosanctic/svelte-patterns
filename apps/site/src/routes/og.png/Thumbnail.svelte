<svelte:options css="injected" />

<script lang="ts">
	import favicon from '#lib/assets/favicon.svg?raw'

	let { eyebrow, title }: { eyebrow?: string | undefined; title: string } = $props()

	// satori wraps text but doesn't resize it, so pick a size the longest titles can hold in a few lines
	const titleSize = $derived(title.length > 60 ? 52 : title.length > 32 ? 64 : 76)

	const logo = `data:image/svg+xml;base64,${btoa(favicon)}`
</script>

<!-- every node carries its styles inline and declares `display: flex`, as that is all satori sees -->
<div
	style="position:relative;display:flex;flex-direction:column;width:100%;height:100%;background-color:#ffffff;border-bottom-color:#ff3e00;border-bottom-style:solid;border-bottom-width:20px;"
>
	<img
		src={logo}
		alt=""
		style="position:absolute;top:-140px;right:-140px;height:560px;opacity:0.08;"
	/>

	<div style="display:flex;flex-direction:column;flex:1;padding:72px;">
		<div style="display:flex;align-items:center;gap:20px;">
			<img src={logo} alt="" style="height:64px;" />
			<div style="display:flex;gap:12px;font-size:44px;font-weight:700;color:#111827;">
				<span>Svelte</span>
				<span style="color:#ff3e00;">Patterns</span>
			</div>
		</div>

		<div
			style="display:flex;flex-direction:column;justify-content:center;flex:1;gap:24px;padding-top:24px;"
		>
			{#if eyebrow}
				<p style="margin:0;font-size:36px;font-weight:600;letter-spacing:4px;color:#6b7280;">
					{eyebrow}
				</p>
			{/if}
			<p style="margin:0;font-size:{titleSize}px;line-height:1.15;font-weight:700;color:#111827;">
				{title}
			</p>
		</div>
	</div>
</div>
