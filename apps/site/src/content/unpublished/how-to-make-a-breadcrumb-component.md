---
title: How To Make A Breadcrumb Component
publish: false
tags: component
---

## URL Based

:::caution
This currently doesnt work, awaiting for this https://github.com/sveltejs/kit/issues/13690
:::

This setup assumes the breadcrumb has a 1 to 1 mapping to the url.

:::tabs(kind=sveltelab)
::svelte src=./how-to-make-a-breadcrumb-component/+layout.svelte [src/routes/+layout.svelte]
::svelte src=./how-to-make-a-breadcrumb-component/Breadcrumb.svelte [src/lib/Breadcrumb.svelte]
::svelte src=./how-to-make-a-breadcrumb-component/segment1+layout.js [src/routes/schools/[school_id]/+layout.js]
::svelte src=./how-to-make-a-breadcrumb-component/segment2+layout.js [src/routes/schools/[school_id]/classes/[class_id]/+layout.js]
:::

## History Based

In this case, the url is flat, and the breadcrumb is generated based on navigation and stored locally. (Todo, figure out which storage is best fit for this kind of data, localstorage, sessionstorage, cookie, snapshot)
