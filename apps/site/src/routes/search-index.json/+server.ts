import { searchIndex } from '#lib/search/search-index.ts'

export const prerender = true

export const GET = () => Response.json({ items: searchIndex })
