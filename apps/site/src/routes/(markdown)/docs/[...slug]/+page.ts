/* eslint-disable no-fallthrough */
import { SITE_NAME } from '#lib/config/constants.ts'
import { AppError } from '#lib/content.ts'

import { getDoc } from '../content.ts'

import { error } from '@sveltejs/kit'
import { OG_META, ogImageUrl } from '#route/og.png/util.ts'
import { definePageMetaTags } from 'svelte-meta-tags'

export const load = async ({ params, url }) => {
	const result = getDoc(params.slug)

	if (result.error?.name === 'DocNotFound') {
		// todo: download the list of endpoints from https://github.com/sveltejs/svelte.dev
		// and do a lookup in memory / file
		// move the logic into getDoc to remove this extra check
		const hasEndpoint = await checkEndpoint(`https://svelte.dev/docs/${params.slug}`)
		const docMissing = AppError.DocMissing({ path: params.slug }).error
		if (hasEndpoint) error(404, docMissing.message, { name: docMissing.name, path: docMissing.path })
	}

	if (result.error) {
		const { name } = result.error
		switch (name) {
			case 'DocMissing':
			case 'DocNotFound':
				error(404, result.error.message, {
					name: result.error.name,
					path: result.error.path,
				})
			case 'Unexpected':
				error(500)
			default:
				void (name satisfies never)
				error(500)
		}
	}

	const title =
		params.slug
			.split('/')
			.at(-1)
			?.replace(/-/g, ' ')
			.replace(/\b\w/g, (c) => c.toUpperCase()) ?? ''
	const description = `${title} — Svelte documentation on ${SITE_NAME}.`
	const alt = `${title} — ${SITE_NAME}`
	const ogImage = ogImageUrl(url.origin, { eyebrow: 'Docs', title })

	return {
		md: result.data,
		...definePageMetaTags({
			canonical: `${url.origin}${url.pathname}`,
			description,
			openGraph: {
				description,
				image: { ...OG_META, alt, url: ogImage },
				title,
				type: 'article',
				url: `${url.origin}${url.pathname}`,
			},
			title: `${title} | ${SITE_NAME}`,
			twitter: {
				cardType: 'summary_large_image',
				description,
				image: ogImage,
				imageAlt: alt,
				title,
			},
		}),
	}
}

const checkEndpoint = async (url: string) => {
	try {
		const res = await fetch(url, { method: 'HEAD' })
		const contentType = res.headers.get('content-type') ?? ''
		return res.ok && contentType.includes('text/html')
	} catch {
		return false
	}
}
