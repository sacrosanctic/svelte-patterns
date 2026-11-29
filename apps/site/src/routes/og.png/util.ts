export const OG_META = {
	height: 630,
	width: 1200,
}

type OgImageParams = {
	eyebrow?: string
	title: string
}

/** The absolute URL of a page's OG image, drawn on the fly by the `/og.png` route */
export const ogImageUrl = (origin: string, { eyebrow, title }: OgImageParams) => {
	const url = new URL('/og.png', origin)
	url.searchParams.set('title', title)
	if (eyebrow) url.searchParams.set('eyebrow', eyebrow)
	return url.href
}
