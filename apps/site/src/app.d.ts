// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { AppError } from '#lib/content.ts'
import type { Props as Sidebar } from '#lib/sidebar.svelte'
import type { MetaTagsProps } from 'svelte-meta-tags'

import 'unplugin-icons/types/svelte'

declare global {
	namespace App {
		interface Error {
			cause?: unknown
			name?: AppError['name']
			path?: string
		}
		interface PageData {
			baseMetaTags?: MetaTagsProps
			pageMetaTags?: MetaTagsProps
			sidebar?: Sidebar
		}
	}
}

export {}
