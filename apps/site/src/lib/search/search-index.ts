export type SearchItem = {
	id: string
	content: string
	/** the section's own heading, '' for the text before the first heading */
	heading: string
	kind: 'docs' | 'patterns'
	/** heading anchor within the page, '' when the section has none */
	sectionId: string
	slug: string
	title: string
	/** the section's h1-h3 ancestor headings, joined with ' › ', '' when it has none */
	trail: string
}

type DocumentText = {
	sections: { id?: string | undefined; depth: number; heading: string; text: string }[]
	text: string
	title?: string | undefined
}

type Frontmatter = Record<string, unknown> | undefined

const normalizeSlug = (name: string) =>
	name
		.toLowerCase()
		.replace(/\s+/g, '-')
		.replace(/[^a-z0-9-]/g, '')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '')

const getDocsSlug = (globPath: string) =>
	globPath
		.replace('/src/content/svelte.dev/docs/', '')
		.replace(/(\/index)?\.md$/, '')
		.replace(/^index$/, '')

const getPatternSlug = (globPath: string) => {
	const parts = globPath.split('/')
	const filename = parts.pop()?.replace('.md', '') ?? ''
	const name = filename === 'index' ? (parts.pop() ?? filename) : filename

	return normalizeSlug(name)
}

const buildSearchItems = (
	textModules: Record<string, DocumentText>,
	metadataModules: Record<string, Frontmatter>,
	kind: SearchItem['kind'],
	getSlug: (path: string) => string,
): SearchItem[] => {
	const items: SearchItem[] = []

	for (const [globPath, text] of Object.entries(textModules)) {
		const slug = getSlug(globPath)

		if (!slug) continue

		const metadata = metadataModules[globPath]
		const title = typeof metadata?.title === 'string' ? metadata.title : (text.title ?? slug)

		// ancestor headings for result trails: h1-h3 stack, deeper headings
		// label their own section but never become part of a trail
		const trailStack: { depth: number; heading: string }[] = []

		for (const section of text.sections) {
			let top = trailStack.at(-1)
			while (top && top.depth >= section.depth) {
				trailStack.pop()
				top = trailStack.at(-1)
			}

			const trail = trailStack.map((entry) => entry.heading).join(' › ')

			if (section.heading && section.depth > 0 && section.depth <= 3) {
				trailStack.push({ depth: section.depth, heading: section.heading })
			}

			items.push({
				id: section.id ? `${kind}:${slug}#${section.id}` : `${kind}:${slug}`,
				content: [section.heading, section.text].filter(Boolean).join('\n'),
				heading: section.heading,
				kind,
				sectionId: section.id ?? '',
				slug,
				title,
				trail,
			})
		}
	}

	return items
}

const docsTextModules = import.meta.glob<DocumentText>('/src/content/svelte.dev/docs/**/*.md', {
	eager: true,
	import: 'default',
	query: '?text',
})

const docsMetadataModules = import.meta.glob<Frontmatter>('/src/content/svelte.dev/docs/**/*.md', {
	eager: true,
	import: 'metadata',
	query: '?metadata',
})

const patternTextModules = import.meta.glob<DocumentText>(
	'/src/content/sveltepatterns.dev/**/*.md',
	{
		eager: true,
		import: 'default',
		query: '?text',
	},
)

const patternMetadataModules = import.meta.glob<Frontmatter>(
	'/src/content/sveltepatterns.dev/**/*.md',
	{
		eager: true,
		import: 'metadata',
		query: '?metadata',
	},
)

export const searchIndex = [
	...buildSearchItems(patternTextModules, patternMetadataModules, 'patterns', getPatternSlug),
	...buildSearchItems(docsTextModules, docsMetadataModules, 'docs', getDocsSlug),
].sort((a, b) => {
	const title = a.title.localeCompare(b.title, undefined, { sensitivity: 'base' })
	if (title !== 0) return title

	return a.slug.localeCompare(b.slug)
})
