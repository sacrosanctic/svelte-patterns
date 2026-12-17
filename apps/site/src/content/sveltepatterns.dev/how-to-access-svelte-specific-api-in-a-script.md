---
title: How To Access Svelte Specific Api In A Script
category: faq
---

## Describe the problem

When you need to run a script that uses Svelte-specific features, such as:

- Seeding a database with API keys from `$env/static/private`
- Using Svelte aliases like `$lib` in an automation script
- Accessing any other Svelte-specific API

A simple `node ./script.js` or `npx tsx ./script.js` won't work because the script is not executed within a Vite context.

## Solution 1: `vite-node`

You can use `vite-node` to run your script within Vite's context.[^1]

`npx vite-node --options.transformMode.ssr='/.*/' ./script.js`

This command ensures that your script is processed by Vite, allowing it to understand Svelte-specific imports and environment variables.

## Solution 2: `vite-run`

In some cases, especially when using command runners like `npx` or `pnpm dlx`, you'll need a wrapper script to properly acquire the Vite context.

```diff
- npx @better-auth/cli generate
+ npx @sacrosanctic/vite-run@latest @better-auth/cli generate
```

## Solution 3: Node subpath imports (SvelteKit 3)

In SvelteKit 3, the `$lib` alias is gone. It is replaced by `#lib`, a [Node subpath import](https://nodejs.org/api/packages.html#subpath-imports) declared in your `package.json` (scaffolding adds this for you):

```json
{
	"imports": {
		"#lib": "./src/lib/index.js",
		"#lib/*": "./src/lib/*"
	}
}
```

Node ≥ 22.18 runs TypeScript natively (type stripping) and resolves subpath imports, so this works with plain `node` — no Vite needed:

```ts
// scripts/seed.ts
import { db } from '#lib/server/db.ts'

console.log(db)
```

```
node scripts/seed.ts
```

## Reference

- [kit#9807 — Execute custom typescript file with ts-node and sveltekit imports](https://github.com/sveltejs/kit/discussions/9807)
- [kit#10985 — How to reuse a `$lib` outside of the SvelteKit build?](https://github.com/sveltejs/kit/discussions/10985)
- [Discord thread](https://discord.com/channels/457912077277855764/1410008048793292872/1412042611442712586)
- [kit#1485 — closing comment](https://github.com/sveltejs/kit/issues/1485#issuecomment-5350608755) (why imports fail outside Kit's build, and what changed in SvelteKit 3)
- [kit#12927 — background workers](https://github.com/sveltejs/kit/discussions/12927) (running background workers / Django-style management commands with `vite-node`)
- [Migrating to SvelteKit 3 — `$lib` is now `#lib`](https://svelte.dev/docs/kit/migrating-to-sveltekit-3)
- https://github.com/sveltejs/kit/issues/1485#issuecomment-5350608755

[^1]: [david-plugge's answer in kit#10985](https://github.com/sveltejs/kit/discussions/10985#discussioncomment-7495285)
