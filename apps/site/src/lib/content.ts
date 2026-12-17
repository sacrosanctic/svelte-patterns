import type { Component } from 'svelte'

import * as v from 'valibot'
import { defineErrors, extractErrorMessage, type InferErrors } from 'wellcrafted/error'
import { Ok, type Result } from 'wellcrafted/result'

export const categories = ['concept', 'faq', 'meta', 'general', 'resource', 'misc'] as const

export const FrontmatterSchema = v.object({
	category: v.picklist(categories),
	title: v.string('Title is required'),
})

export type Frontmatter = v.InferOutput<typeof FrontmatterSchema>

export const categoryLabels: Record<Frontmatter['category'], string> = {
	concept: 'Concept',
	faq: 'FAQ',
	general: 'General',
	meta: 'Meta',
	misc: 'Misc',
	resource: 'Resource',
}

/** an entry with its component, for the route that renders the document */
export type Md = MdEntry & {
	component: Component
}

/** a document without its component: everything the sidebar and listings need */
export type MdEntry = {
	metadata: Frontmatter
	slug: string
	sourcePath: string
}

/** an imported document module: the component is all a route renders with */
export type RawMd = {
	default: Component
}

export const AppError = defineErrors({
	DocMissing: ({ path }: { path: string }) => ({
		message: 'This doc has not been created yet.',
		path,
	}),
	DocNotFound: ({ path }: { path: string }) => ({
		message: 'Page not found',
		path,
	}),
	Unexpected: ({ cause }: { cause: unknown }) => ({
		cause,
		message: `oops: ${extractErrorMessage(cause)}`,
	}),
})
export type AppError = InferErrors<typeof AppError>

const normalizeSlug = (name: string) =>
	name
		.toLowerCase()
		.replace(/\s+/g, '-')
		.replace(/[^a-z0-9-]/g, '')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '')

// the frontmatter alone, through the ?metadata import: the sidebar lists
// documents without importing a single component
const metadataModules = import.meta.glob<Frontmatter | undefined>(
	`/src/content/sveltepatterns.dev/**/*.md`,
	{
		eager: true,
		import: 'metadata',
		query: '?metadata',
	},
)

/** validates the frontmatter of a ?metadata glob and derives each document's slug */
export const buildDocEntries = (
	metadataModules: Record<string, Frontmatter | undefined>,
): MdEntry[] => {
	const entries: MdEntry[] = []

	for (const [globPath, metadata] of Object.entries(metadataModules)) {
		const parts = globPath.split('/')
		const filename = parts.pop()!.replace('.md', '')
		const name = filename === 'index' ? parts.pop()! : filename
		const slug = normalizeSlug(name)

		if (!slug) continue

		const result = v.safeParse(FrontmatterSchema, metadata)

		if (!result.success) {
			const issues = result.issues.map((i) => i.message).join(', ')
			throw Error(`Invalid frontmatter in ${globPath}: ${issues}`)
		}

		entries.push({ metadata: result.output, slug, sourcePath: globPath })
	}

	return entries.sort((a, b) => {
		const t = a.metadata.title.localeCompare(b.metadata.title, undefined, { sensitivity: 'base' })
		if (t !== 0) return t
		return a.slug.localeCompare(b.slug)
	})
}

export const mdEntries = buildDocEntries(metadataModules)
const entryBySlug = new Map<string, MdEntry>(mdEntries.map((d) => [d.slug, d]))

// a document's component, imported when a page renders it
const componentModules = import.meta.glob<Component>(
	`/src/content/sveltepatterns.dev/**/*.md`,
	{ import: 'default' },
)

export const getDoc = async (slug: string): Promise<Result<Md, AppError>> => {
	const entry = entryBySlug.get(slug)
	if (!entry) return AppError.DocNotFound({ path: slug })

	try {
		const component = await componentModules[entry.sourcePath]?.()
		if (!component) return AppError.DocNotFound({ path: slug })
		return Ok({ ...entry, component })
	} catch (e) {
		return AppError.Unexpected({ cause: e })
	}
}
