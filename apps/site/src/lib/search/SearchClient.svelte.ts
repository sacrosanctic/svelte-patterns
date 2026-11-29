import type { SearchItem } from './search-index.ts'

import { betterFetch } from '@better-fetch/fetch'
import { Document as FlexSearchDocument } from 'flexsearch'
import { SvelteMap, SvelteSet } from 'svelte/reactivity'

export class SearchClient {
	get current(): SearchItem[] {
		// matches belong to the last query actually searched, so a fresh
		// keystroke never dresses the page list up as search results
		return this.#lastQuery.length >= 2 ? this.#matches : this.#pages
	}
	get lastQuery(): string {
		return this.#lastQuery
	}
	get pages(): SearchItem[] {
		return this.#pages
	}

	get stats() {
		return {
			matches: this.#matches.length,
			total: this.#documents.length,
		}
	}

	get status(): string {
		return this.#status
	}

	#documents: SearchItem[] = $state([])

	#index: FlexSearchDocument<SearchItem> | null = null

	#lastQuery: string = $state('')
	#matches: SearchItem[] = $state([])
	#pages: SearchItem[] = $state([])
	#searchTimer: null | ReturnType<typeof setTimeout> = null
	#status: 'error' | 'idle' | 'loading' | 'ready' = $state('idle')
	#url: string

	constructor(url: string) {
		this.#url = url
	}

	async load(): Promise<void> {
		if (this.#status === 'loading' || this.#status === 'ready') return

		this.#status = 'loading'

		const { data, error } = await betterFetch<{ items: SearchItem[] }>(this.#url)

		if (error) {
			console.error(error.message || (error.status ? `HTTP ${error.status}` : 'Network error'))
			this.#status = 'error'
			return
		}

		this.#documents = data.items
		this.#buildPages()
		await this.#buildIndex()
		this.#matches = Array.from(this.#documents)
		this.#status = 'ready'
	}
	reset(): void {
		if (this.#searchTimer) clearTimeout(this.#searchTimer)

		this.#lastQuery = ''
		this.#matches = Array.from(this.#documents)
	}

	search(query: string): void {
		if (this.#searchTimer) clearTimeout(this.#searchTimer)

		const trimmed = query.trim()
		if (trimmed.length < 2) {
			this.reset()
			return
		}

		this.#searchTimer = setTimeout(() => {
			this.#runSearch(trimmed)
		}, 140)
	}

	async #buildIndex(): Promise<void> {
		const nextIndex = new FlexSearchDocument<SearchItem>({
			cache: true,
			context: true,
			document: {
				id: 'id',
				field: ['title', 'content'],
				store: ['kind', 'slug', 'title'],
			},
			tokenize: 'forward',
		})

		for (const item of this.#documents) {
			nextIndex.add(item)
		}

		this.#index = nextIndex
	}

	#buildPages(): void {
		const first = new SvelteMap<string, SearchItem>()

		for (const item of this.#documents) {
			const key = `${item.kind}:${item.slug}`
			const seen = first.get(key)

			// the section without an anchor sits at the top of the page
			if (!seen || (seen.sectionId !== '' && item.sectionId === '')) first.set(key, item)
		}

		this.#pages = Array.from(first.values())
	}

	#documentFor(id: number | string): SearchItem | undefined {
		const key = String(id)
		return this.#documents.find((currentItem) => currentItem.id === key)
	}

	// the section without an anchor sits at the top of the page
	#pageItem(item: SearchItem): SearchItem {
		return (
			this.#documents.find(
				(currentItem) =>
					currentItem.kind === item.kind &&
					currentItem.slug === item.slug &&
					currentItem.sectionId === '',
			) ?? item
		)
	}

	async #runSearch(normalizedQuery: string): Promise<void> {
		if (!this.#index) return

		const searchResults = this.#index.search(normalizedQuery, { enrich: true, limit: 12 })

		const found: SearchItem[] = []
		const seenIds = new SvelteSet<string>()
		const contentItems: SearchItem[] = []
		// pages with a section hit don't need an extra page row on top
		const pagesWithSectionHits = new SvelteSet<string>()

		const push = (item: SearchItem | undefined) => {
			if (!item || seenIds.has(item.id)) return

			seenIds.add(item.id)
			found.push(item)
		}

		for (const field of searchResults) {
			if (field.field !== 'content') continue

			for (const result of field.result) {
				const item = this.#documentFor(result.id)
				if (!item) continue

				contentItems.push(item)
				pagesWithSectionHits.add(`${item.kind}:${item.slug}`)
			}
		}

		// title hits mean the page matches, not each of its sections: collapse
		// them to the page's own row, after the pages that matched in content
		for (const field of searchResults) {
			if (field.field !== 'title') continue

			for (const result of field.result) {
				const item = this.#documentFor(result.id)
				if (!item || pagesWithSectionHits.has(`${item.kind}:${item.slug}`)) continue

				pagesWithSectionHits.add(`${item.kind}:${item.slug}`)
				push(this.#pageItem(item))
			}
		}

		for (const item of contentItems) push(item)

		this.#matches = found
		this.#lastQuery = normalizedQuery
	}
}
