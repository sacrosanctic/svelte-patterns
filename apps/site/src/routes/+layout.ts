import { SITE_NAME, TAG_LINE } from '#lib/config/constants.ts'

import { defineBaseMetaTags } from 'svelte-meta-tags'

export const load = ({ url }) => {
	return {
		...defineBaseMetaTags({
			description: TAG_LINE,
			openGraph: {
				description: TAG_LINE,
				siteName: SITE_NAME,
				title: SITE_NAME,
				type: 'website',
				url: new URL(url.pathname, url.origin).href,
			},
			title: SITE_NAME,
			twitter: { cardType: 'summary_large_image', description: TAG_LINE, title: SITE_NAME },
		}),
	}
}
