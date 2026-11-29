import { dev } from '$app/env'
import { read } from '$app/server'

import { SITE_NAME } from '#lib/config/constants.ts'

import Thumbnail from './Thumbnail.svelte'
import { OG_META } from './util.ts'

import inter400 from '@fontsource/inter/files/inter-latin-400-normal.woff'
import inter600 from '@fontsource/inter/files/inter-latin-600-normal.woff'
import inter700 from '@fontsource/inter/files/inter-latin-700-normal.woff'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import { html } from 'satori-html'
import { render } from 'svelte/server'

const loadFont = async (data: string, weight: 400 | 600 | 700) => ({
	name: 'Inter',
	data: await read(data).arrayBuffer(),
	style: 'normal' as const,
	weight,
})

const fonts = Promise.all([
	loadFont(inter400, 400),
	loadFont(inter600, 600),
	loadFont(inter700, 700),
])

export const GET = async ({ url }) => {
	const { body, head } = render(Thumbnail, {
		props: {
			eyebrow: url.searchParams.get('eyebrow') ?? undefined,
			title: url.searchParams.get('title') ?? SITE_NAME,
		},
	})

	const VNode = html(`<head>${head}</head>${body}`)
	const svg = await satori(decodeVNode(VNode), {
		fonts: await fonts,
		...OG_META,
	})
	const png = new Resvg(svg, { fitTo: { mode: 'original' } }).render().asPng()

	const response = new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } })
	if (!dev) response.headers.set('cache-control', 'public, max-age=2592000, immutable')
	return response
}

type VNode = ReturnType<typeof html>

/**
 * Decodes the XML-ified parts of string subnodes
 * to revert to the original content
 *
 * @param node the original node
 * @returns the node with replaced leaves
 */
function decodeVNode(node: VNode): VNode {
	const children = node.props.children
	if (!children) return node

	let decodedChildren: typeof children
	if (typeof children === 'string') decodedChildren = decodeXML(children)
	else if (Array.isArray(children)) decodedChildren = children.map(decodeVNode)
	else decodedChildren = decodeVNode(children)

	if (decodedChildren === children) return node

	return {
		...node,
		props: { ...node.props, children: decodedChildren },
	}
}

const XML_ENTITIES: Record<string, string> = {
	'&amp;': '&',
	'&apos;': "'",
	'&gt;': '>',
	'&lt;': '<',
	'&quot;': '"',
}

const XML_ENTITY_REGEX = new RegExp(
	`&(?:${Object.keys(XML_ENTITIES)
		.map((entity) => entity.slice(1, -1))
		.join('|')});`,
	'g',
)

function decodeXML(original: string) {
	return original.replace(XML_ENTITY_REGEX, (match) => XML_ENTITIES[match] ?? match)
}
