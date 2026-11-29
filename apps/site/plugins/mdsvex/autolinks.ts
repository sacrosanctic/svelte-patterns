import type { Bundle, NodeView, TextRun } from 'mdsvex/compile'

/** a bare url in prose, the gfm autolink extension, which commonmark itself lacks */
const BARE_URL = /\bhttps?:\/\/[^\s<>"]+/g
/** punctuation that ends a sentence more than it ends a url */
const TRAILING = /[.,;:!?]+$/

function trim_url(raw: string): string {
	let url = raw.replace(TRAILING, '')
	// a close paren with no open one before it belongs to the prose, `(see https://x.com/a)`
	while (url.endsWith(')')) {
		const opens = (url.match(/\(/g) ?? []).length
		const closes = (url.match(/\)/g) ?? []).length
		if (closes <= opens) break
		url = url.slice(0, -1)
	}
	return url
}

/**
 * every bare `http(s)://…` url in the text of a document becomes a link to
 * itself, as github renders them: the parser leaves one as text, only
 * `<https://…>` in angle brackets is an autolink of its own
 *
 * code spans, fences, expressions, the text of an autolink and of elements
 * that hold code never reach a text handler. the label of a link does, where
 * a link of its own would nest anchors, so a run inside a link is skipped
 */
export const autolinks = (): Bundle => ({
	name: 'autolinks',
	parse: {
		sequential: true,
		text(run: TextRun) {
			for (let up: NodeView | null = run.parent; up !== null; up = up.parent) {
				if (up.type === 'link') return
			}
			for (const match of run.text.matchAll(BARE_URL)) {
				const url = trim_url(match[0])
				const at = match.index ?? 0
				if (url === '') continue
				run.replace(at, at + url.length, 'link', { href: url }).append('text', url)
			}
		},
	},
})
