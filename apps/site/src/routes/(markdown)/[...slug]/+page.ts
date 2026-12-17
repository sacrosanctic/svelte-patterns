/* eslint-disable no-fallthrough */
import { SITE_NAME } from '#lib/config/constants.ts'
import { categoryLabels, getDoc } from '#lib/content.ts'

import { error } from '@sveltejs/kit'
import { OG_META, ogImageUrl } from '#route/og.png/util.ts'
import { definePageMetaTags } from 'svelte-meta-tags'

export const load = async ({ params, url }) => {
	const result = await getDoc(params.slug)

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
				return void (name satisfies never)
		}
	}

	const title = result.data.metadata.title
	const description = `${title} — a community-sourced Svelte pattern on ${SITE_NAME}.`
	const alt = `${title} — ${SITE_NAME}`
	const ogImage = ogImageUrl(url.origin, {
		eyebrow: categoryLabels[result.data.metadata.category],
		title,
	})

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
