import { gzipSync } from 'node:zlib'

import output from '../../src/lib/markdown/sveltelab/output.json' with { type: 'json' }
import { globalCss, rootLayout } from '../../src/lib/markdown/sveltelab/strings.js'

import lzString from 'lz-string'

export type ReplFile = { name: string; contents: string }

// https://github.com/sveltejs/svelte.dev/blob/3bc1aca0060f114684f351c18d0e3c62adfd3807/apps/svelte.dev/src/routes/(authed)/playground/%5Bid%5D/gzip.js#L1-L17
const compress_and_encode_text = (input: string): string =>
	gzipSync(Buffer.from(input, 'utf8')).toString('base64url')

/** a link that opens the files in the svelte.dev playground */
export const svelte_playground_href = (files: ReplFile[]): string => {
	const payload = {
		files: files.map(({ name, contents }) => ({
			name,
			basename: name,
			contents,
			text: true,
			type: 'file',
		})),
	}
	const hash = compress_and_encode_text(JSON.stringify(payload))
	return `https://svelte.dev/playground/hello-world#${hash}`
}

type FileSystemNode = { directory: Tree } | { file: { contents: string } }

interface Tree {
	[name: string]: FileSystemNode
}

const add_file_to_tree = (tree: Tree, path: string, contents: string) => {
	const parts = path.split('/')
	let current = tree

	for (const [i, part] of parts.entries()) {
		if (i === parts.length - 1) {
			current[part] = { file: { contents } }
		} else {
			if (!current[part] || !('directory' in current[part])) {
				current[part] = { directory: {} }
			}
			current = current[part].directory
		}
	}
}

const inject_css = (tree: Tree, path: string, importPath: string) => {
	const parts = path.split('/')
	let current = tree

	for (const [i, part] of parts.entries()) {
		if (!current[part]) return
		if (i === parts.length - 1) {
			const fileNode = current[part]
			if (!('file' in fileNode)) return

			const original = fileNode.file.contents
			const importLine = `\timport "${importPath}"`

			const scriptMatch = original.match(/(<script[^>]*>)([\s\S]*?)<\/script>/)
			if (!scriptMatch) {
				fileNode.file.contents = `<script>\n${importLine}\n</script>\n\n${original}`
				return
			}

			const newScript = `${scriptMatch[1]}\n${importLine}${scriptMatch[2]}\n</script>`
			fileNode.file.contents = original.replace(scriptMatch[0], newScript)
		} else {
			if (!('directory' in current[part])) return
			current = current[part].directory
		}
	}
}

/** a link that opens the files in a full sveltekit project on sveltelab */
export const sveltelab_href = (files: ReplFile[]): string => {
	const fileSystemTree = structuredClone(output)

	add_file_to_tree(fileSystemTree, 'src/routes/+layout.svelte', rootLayout)
	add_file_to_tree(fileSystemTree, 'src/global.css', globalCss)
	files.forEach(({ name, contents }) => add_file_to_tree(fileSystemTree, name, contents))
	inject_css(fileSystemTree, 'src/routes/+layout.svelte', '../global.css')

	const hash = lzString.compressToEncodedURIComponent(JSON.stringify(fileSystemTree))
	return `https://sveltelab.dev?t=basic#code=${hash}`
}
