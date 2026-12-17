import type { Props as Sidebar } from '#lib/sidebar.svelte'

import { categoryLabels, mdEntries } from '#lib/content.ts'

export const load = () => {
	// todo:refactor
	const grouped = Object.groupBy(mdEntries, (m) => m.metadata.category)

	return {
		sidebar: {
			groups: [
				{ category: 'concept', items: grouped.concept ?? [], label: categoryLabels.concept },
				{ category: 'meta', items: grouped.meta ?? [], label: categoryLabels.meta },
				{ category: 'faq', items: grouped.faq ?? [], label: categoryLabels.faq },
			],
		} satisfies Sidebar,
	}
}
