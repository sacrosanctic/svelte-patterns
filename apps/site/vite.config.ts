import { svelteLeafPlugin } from './plugins/vite/svelte-leaf.ts'
import { GITHUB_REPO_URL } from './src/lib/config/constants.ts'

import { anchors } from '@mdsvex/plugin-anchors'
import { callouts } from '@mdsvex/plugin-callouts'
import { references } from '@mdsvex/plugin-references'
import { tabs } from '@mdsvex/plugin-tabs'
import adapterNode from '@sveltejs/adapter-node'
import adapterVercel from '@sveltejs/adapter-vercel'
import { sveltekit } from '@sveltejs/kit/vite'
import tailwindcss from '@tailwindcss/vite'
import { mdsvex } from 'mdsvex'
import Icons from 'unplugin-icons/vite'
import { defineConfig } from 'vite'

export default defineConfig({
	build: {
		rollupOptions: {
			external: ['@resvg/resvg-js'],
		},
	},
	// resvg-js ships a native binary the bundler must not parse: keep it external, loaded at runtime
	optimizeDeps: {
		exclude: ['@resvg/resvg-js'],
	},
	plugins: [
		tailwindcss(),
		svelteLeafPlugin(),
		mdsvex({
			components: '#lib/markdown/components.ts',
			extensions: ['.svx', '.md'],
			heading_ids: true,
			highlight: {
				// every fence shows line numbers, matching the old shiki css counters
				line_numbers: true,
				// unknown fence languages render as plain escaped code
				on_unknown_language: 'plain',
			},
			plugins: [
				tabs(),
				callouts(),
				anchors({ attrs: { class: 'header-anchor' }, position: 'wrap' }),
				// bare urls become links, and @user, #123, owner/repo#123 and commit hashes link to the repo
				references({
					repo: new URL(GITHUB_REPO_URL).pathname.slice(1),
					linkify: true,
				}),
			],
			// search index holds prose only, like the old ?raw + stripMarkdown
			text: { code_blocks: false },
		}),
		sveltekit({
			adapter: process.env.VERCEL_ENV ? adapterVercel() : adapterNode(),
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
			},
			preprocess: [
				{
					markup: ({ content }) => {
						const root = process.cwd()
						const result = content.replace('__WORKSPACE_ROOT__', root)
						return { code: result }
					},
				},
			],
			prerender: {
				handleMissingId: (details) => {
					if (details.id === 'main-content') return
				},
			},
		}),
		Icons({ compiler: 'svelte' }),
	],
	ssr: {
		external: ['@resvg/resvg-js'],
	},
})
