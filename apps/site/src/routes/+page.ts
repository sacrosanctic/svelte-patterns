import { SITE_NAME, TAG_LINE } from '#lib/config/constants.ts'

import { OG_META, ogImageUrl } from '#route/og.png/util.ts'
import { definePageMetaTags } from 'svelte-meta-tags'

const TITLE = 'Svelte Patterns — A Svelte Grimoire'

export const load = ({ url }) => {
	const ogImage = ogImageUrl(url.origin, { eyebrow: 'A Svelte Grimoire', title: SITE_NAME })

	return {
		...definePageMetaTags({
			canonical: `${url.origin}/`,
			description: TAG_LINE,
			openGraph: {
				description: TAG_LINE,
				image: { ...OG_META, alt: TITLE, url: ogImage },
				title: TITLE,
				type: 'website',
				url: `${url.origin}/`,
			},
			title: TITLE,
			twitter: {
				cardType: 'summary_large_image',
				description: TAG_LINE,
				image: ogImage,
				imageAlt: TITLE,
				title: TITLE,
			},
		}),
	}
}
