<script lang="ts" module>
	const STORE = 'mdsvex-tabs:'
	const EVENT = 'mdsvex-tabs'

	const key_of = (tab: HTMLElement) => (tab.textContent ?? '').trim()
</script>

<script lang="ts">
	import '@mdsvex/plugin-tabs/tabs.css'

	import { onMount, setContext, tick } from 'svelte'
	import type { Snippet } from 'svelte'

	import PlaygroundLink from './playground-link.svelte'
	import TabList from './tab-list.svelte'

	interface Props {
		children?: Snippet
		/** `"true"` when the tabs wrap code fences, set by the plugin */
		code?: string
		/** the container's demo arg (`true` or `client`); the svelte-leaf plugin
		 * consumes it by injecting the Demo fence, the container itself only
		 * accepts it so the generated usage type-checks */
		demo?: boolean | string
		group?: string
		/** the playground url of the files the tabs show, written percent-encoded
		 * by the svelte-leaf plugin, for containers marked kind=… */
		href?: string
		/** which playground the code opens in, from `(kind=…)`; the svelte-leaf
		 * plugin reads it to compute the href, the container only accepts it so
		 * the generated usage type-checks */
		kind?: 'svelte' | 'sveltelab' | (string & {})
		label?: Snippet
	}

	// eslint-disable-next-line svelte/no-unused-props -- demo and kind are accepted for the usage check alone
	let { children, code, group, href, label }: Props = $props()

	const id = $props.id()

	let selected = $state(0)
	let list = $state<HTMLElement>()

	/** @returns {HTMLElement[]} */
	function tabs(): HTMLElement[] {
		return list ? Array.from(list.querySelectorAll<HTMLElement>(':scope > [role="tab"]')) : []
	}

	function show(key: string) {
		const index = tabs().findIndex((tab) => key_of(tab) === key)
		if (index !== -1) selected = index
	}

	async function select(index: number) {
		const tab = tabs()[index]
		selected = index
		if (!group || !tab) return
		const key = key_of(tab)
		try {
			localStorage.setItem(STORE + group, key)
		} catch {
			// storage can be turned off, the tabs still switch
		}
		// tab sets above this one change height, the tab stays under the pointer
		const top = tab.getBoundingClientRect().top
		dispatchEvent(new CustomEvent(EVENT, { detail: { from: id, group, key } }))
		await tick()
		scrollBy(0, tab.getBoundingClientRect().top - top)
	}

	function keydown(event: KeyboardEvent) {
		const all = tabs()
		const from = all.indexOf(event.currentTarget as HTMLElement)
		const current = all[from]
		if (from === -1 || !current) return
		const forward = getComputedStyle(current).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
		const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'
		let to: number
		if (event.key === forward) to = (from + 1) % all.length
		else if (event.key === back) to = (from - 1 + all.length) % all.length
		else if (event.key === 'Home') to = 0
		else if (event.key === 'End') to = all.length - 1
		else return
		event.preventDefault()
		all[to]?.focus()
		select(to)
	}

	// after hydration, so the server and the first client render agree on the first tab
	onMount(() => {
		if (!group) return
		let stored: null | string = null
		try {
			stored = localStorage.getItem(STORE + group)
		} catch {
			// no storage, the first tab stays
		}
		if (stored !== null) show(stored)
		const sync = (event: Event) => {
			const detail = (event as CustomEvent).detail
			// two tabs of one set can share a label, the set that was clicked has its choice
			if (detail.group === group && detail.from !== id) show(detail.key)
		}
		addEventListener(EVENT, sync)
		return () => removeEventListener(EVENT, sync)
	})

	setContext('mdsvex-tabs', {
		id,
		keydown,
		select,
		get selected() {
			return selected
		},
	})
	// a tab is rendered twice, as its button in the list and as its panel here
	setContext('mdsvex-tabs-list', false)
</script>

<div class={['tabs', code && 'tabs-code']}>
	{#if label}<p class="tabs-label" id="{id}-label">{@render label()}</p>{/if}
	<div class="tabs-header">
		<div
			class="tabs-list"
			role="tablist"
			aria-labelledby={label ? `${id}-label` : undefined}
			bind:this={list}
		>
			<TabList>{@render children?.()}</TabList>
		</div>

		{#if href}
			<div class="tabs-aside">
				<PlaygroundLink {href}>playground</PlaygroundLink>
			</div>
		{/if}
	</div>
	{@render children?.()}
</div>
