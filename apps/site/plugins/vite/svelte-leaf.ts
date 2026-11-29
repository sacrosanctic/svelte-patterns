import type { Plugin } from 'vite'

import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import { type ReplFile, svelte_playground_href, sveltelab_href } from './playground-hrefs.ts'

/**
 * rewrites the `::svelte` leaf of a repl tabs block into a plain src= code
 * fence, and injects a Preview tab into containers marked preview=…, before
 * mdsvex parses the document. the fences then render through the native
 * path: the file is read and highlighted, the tabs plugin makes them tabs,
 * and the pre replacement renders the preview live
 *
 *   :::tabs(kind=svelte, demo=true)
 *   ::svelte[App.svelte](src=./App.svelte)
 *   :::
 *
 * the label is optional: ::svelte(src=./App.svelte) and
 * ::svelte src=./App.svelte fall back to the file name from src
 *
 * demo=true runs the entry file (the first of the tab container) on the
 * server as a first Demo tab, demo=client defers it to a button. the
 * injection happens on the raw source, so the highlighter's fence check sees
 * the document has code
 *
 * the container also gets a href= arg with the playground link of its files,
 * computed here where the file texts are at hand. the link then ships in the
 * server-rendered page and works with js off, which the client can never do:
 * it has no file texts until it fetched them one by one
 */
const tabName = (label: string | undefined, src: string) => label ?? src.split(/[\\/]/).pop()!

/** the playground href of the files the fences of a tabs body show */
const playground_href = (kind: string, body: string, id: string): string | undefined => {
	const files: ReplFile[] = []
	for (const fence of body.matchAll(/^```svelte ?([^\n]*)$/gm)) {
		const meta = fence[1] ?? ''
		const src = meta.match(/\bsrc=(\S+)/)?.[1]
		// a fence without a file shows its own code, it takes no part in the repl
		if (!src) continue
		// the demo tab runs the files, it is not one of them
		if (/(^|\s)demo(?:=true)?(?=\s|$)/.test(meta)) continue
		const [spec = '', slice] = src.split('#')
		let contents: string
		try {
			contents = readFileSync(resolve(dirname(id), spec), 'utf8')
		} catch {
			// mdsvex reports the unreadable file when it renders the fence
			return undefined
		}
		// the fence drops the newline its close sits on, the repl takes the code it shows
		contents = contents.replace(/\n$/, '')
		// a line slice, the reader sees the lines alone, the repl takes them alone
		const lines = slice?.match(/^L(\d+)(?:-L(\d+))?$/)
		if (lines) {
			const from = Number(lines[1])
			const to = lines[2] === undefined ? undefined : Number(lines[2])
			contents = contents
				.split('\n')
				.slice(from - 1, to)
				.join('\n')
		}
		files.push({ name: meta.match(/\[([^\]]+)\]/)?.[1] ?? tabName(undefined, spec), contents })
	}
	if (files.length === 0) return undefined
	return kind === 'svelte' ? svelte_playground_href(files) : sveltelab_href(files)
}

/** writes the playground href of every repl tabs container into its args */
const inject_hrefs = (source: string, id: string): string => {
	const lines = source.split('\n')
	let changed = false
	for (let i = 0; i < lines.length; i++) {
		const open = lines[i]?.match(/^:::tabs\((.*)\)\s*$/)
		if (!open) continue
		const args = open[1] ?? ''
		// the matching close, nested :::name containers deepen the walk
		let depth = 1
		let close = -1
		for (let j = i + 1; j < lines.length; j++) {
			const line = lines[j]!
			if (!/^:::/.test(line)) continue
			if (/^:::\s*$/.test(line)) {
				depth--
				if (depth === 0) {
					close = j
					break
				}
			} else {
				depth++
			}
		}
		if (close === -1) continue
		const body = lines.slice(i + 1, close).join('\n')
		const kind = args.match(/\bkind=(svelte|sveltelab)\b/)?.[1]
		const href = kind ? playground_href(kind, body, id) : undefined
		if (!href) continue
		// the href is a url with hashes, written percent-encoded to keep the
		// args of the directive to plain words, the link decodes it back
		lines[i] = `:::tabs(${args}, href=${encodeURIComponent(href)})`
		changed = true
	}
	return changed ? lines.join('\n') : source
}

export const svelteLeafPlugin = (): Plugin => ({
	name: 'svelte-leaf',
	enforce: 'pre',
	transform(code, id) {
		if (!id.endsWith('.md') || id.includes('node_modules')) return
		if (!code.includes('::svelte') && !code.includes(':::tabs(')) return

		const rewritten = code
			.replace(
				/^::svelte ?(?:\[([^\]]+)\])?\(src=([^)\s]+)[^)]*\)(?: ?\[([^\]]+)\])?/gm,
				(_m, label: string | undefined, src: string, label2: string | undefined) =>
					'```svelte src=' + src + ' [' + tabName(label ?? label2, src) + ']\n```',
			)
			.replace(
				/^::svelte (src=\S+)(?: \[(.+)\])?$/gm,
				(_m, src: string, label: string | undefined) =>
					'```svelte ' + src + ' [' + tabName(label, src) + ']\n```',
			)

		const injected = rewritten.replace(
			/(:::tabs\([^)]*demo[^)]*\)\n)([\s\S]*?)(\n:::)/g,
			(_match, open: string, body: string, close: string) => {
				// an authored run fence or Demo tab wins, no double demo
				if (body.includes('[Demo]') || /```svelte src=\S+ run/.test(body)) {
					return open + body + close
				}
				const entry = body.match(/^```svelte src=(\S+)/m)?.[1]
				if (!entry) return open + body + close

				const run_meta = open.match(/demo=([^),]+)/)?.[1] === 'client' ? 'run=client' : 'run'
				// the demo comes first, the files it runs follow
				return `${open}\n\`\`\`svelte src=${entry} ${run_meta} demo [Demo]\n\`\`\`\n${body}${close}`
			},
		)

		const with_hrefs = inject_hrefs(injected, id)
		if (with_hrefs === code) return
		return with_hrefs
	},
})
