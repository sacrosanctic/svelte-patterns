<script lang="ts">
	import { onMount } from 'svelte'
	import type { Component, Snippet } from 'svelte'

	import IconCheck from '~icons/mdi/check'
	import IconCopy from '~icons/mdi/content-copy'

	type Module = Record<string, unknown>

	let {
		children,
		code,
		demo,
		lang,
		load,
		module,
	}: {
		children: Snippet
		/** the code a reader sees, without directive markers */
		code?: string
		/** the container's Demo tab: render the demo alone, register no file */
		demo?: boolean | string
		lang?: string
		/** a function that imports the module of a fence marked `run=client` */
		load?: () => Promise<Module>
		/** the module of a fence marked `run`, imported with the document */
		module?: Module
	} = $props()

	const is_component = (value: unknown): value is Component => typeof value === 'function'

	const is_demo = $derived(demo === true || demo === 'true')

	const Demo = $derived(
		lang === 'svelte' && module && is_component(module.default) ? module.default : undefined,
	)

	let ClientDemo = $state<Component>()

	// the copy button swaps to a check for a moment after a copy
	let copied = $state(false)
	let block = $state<HTMLElement>()
	let timer: ReturnType<typeof setTimeout> | undefined

	// copies the code the reader sees, the line numbers are not part of it
	const copy_code = async () => {
		let text = code
		if (text === undefined) {
			const pre = block?.querySelector('pre')
			if (!pre) return
			const clone = pre.cloneNode(true) as HTMLElement
			clone.querySelectorAll('.ln').forEach((line_number) => line_number.remove())
			text = clone.textContent ?? ''
		}
		try {
			await navigator.clipboard.writeText(text)
		} catch {
			return
		}
		copied = true
		clearTimeout(timer)
		timer = setTimeout(() => (copied = false), 1500)
	}

	onMount(() => () => clearTimeout(timer))
</script>

{#if is_demo}
	{#if Demo}
		<div class="not-prose my-4 overflow-hidden rounded-lg border border-border p-4"><Demo /></div>
	{:else if load}
		<button
			type="button"
			class="js-only not-prose my-4 rounded-md border border-border px-3 py-1.5 text-sm capitalize transition-colors hover:bg-muted-foreground/20"
			onclick={async () => {
				const loaded = await load()
				if (is_component(loaded.default)) ClientDemo = loaded.default
			}}
		>
			Run
		</button>
		{#if ClientDemo}
			<div class="not-prose my-4 overflow-hidden rounded-lg border border-border p-4">
				<ClientDemo />
			</div>
		{/if}
	{/if}
{:else}
	{#if Demo}
		<div class="not-prose my-4 overflow-hidden rounded-lg border border-border">
			<div class="bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground capitalize">Demo</div>
			<div class="p-4"><Demo /></div>
		</div>
	{/if}

	<div class="group relative" bind:this={block}>
		<button
			type="button"
			class="js-only absolute top-2 right-2 z-10 rounded-md border border-border bg-muted/80 p-1.5 text-muted-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100"
			aria-label="Copy code to clipboard"
			onclick={copy_code}
		>
			{#if copied}
				<IconCheck class="size-4 text-primary" aria-hidden="true" />
			{:else}
				<IconCopy class="size-4" aria-hidden="true" />
			{/if}
		</button>
		{@render children()}
	</div>
{/if}
