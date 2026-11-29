/// <reference types="mdsvex/globals" />

// allows for .md import as svelte files

declare module '*.md' {
	import type { Component } from 'svelte'
	const component: Component
	export default component
	export const metadata: Record<string, unknown> | undefined
}
