---
title: Conditional Streaming
category: concept
---

## For SSR

This returns either `data` for SSR or a promise of `data` for CSR.

:::tabs(kind=sveltelab)

::svelte src=./ssr-routes-+page.s.js [src/routes/+page.s.js]
::svelte src=./ssr-routes-+page.svelte [src/routes/+page.svelte]

:::

## For Loading Indicator

Used to display a loading indicator only when the data is slow.

:::tabs(kind=sveltelab)
::svelte src=./loader-routes-about-+page.s.js [src/routes/about/+page.server.js]
::svelte src=./loader-routes-about-+page.svelte [src/routes/about/+page.svelte]
:::

<!--
cant seem to make this work
 export const load = async () => {
	return {
		slow: await resolveBy(getSlowData, 200),
	}
}

const resolveBy = async (promise, ms) => {
	const result = await Promise.race([delay(ms), promise])
	return result ?? promise
} -->

## Reference

- https://geoffrich.net/posts/conditionally-stream-data/
- https://khromov.se/sveltekit-streaming-the-complete-guide/
