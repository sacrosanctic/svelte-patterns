# Style Guide

This docsite consists of 2 parts: Standalone content and Shadow content.

## Standalone Content

Stored in `/src/content/sveltepatterns.dev/`

All files must have YAML frontmatter:

```yaml
---
title: Example Title
category: concept | faq | meta
minimumVersion:
  svelte: ^5.0.0
  sveltekit: ^2.0.0
deprecated:
  version: ^5.1.0
  note: Optional explanation
---
```

### Concept

Acts like a glossary, puts a name to a concept, and something linkable in conversation.

### FAQ

The title is question. And the content aims to answer it.

Start with `# Describe the problem`, then `# Solution` with each solution being an `##` header.

### Meta

maybe this shouldnt be a category

---

## Shadow Content

Stored in `/src/content/svelte.dev`

Shadows URLs from the main site (svelte.dev). Does not duplicate content—just mirrors the URL.

All md files must have a title in frontmatter:

```yaml
---
title: Example Title
---
```

### Community Resources

When making an attribution. It should have a link, author name, and the title. Resources without a publish date cannot be referenced.

---

## Authoring (mdsvex)

Documents are compiled by [mdsvex](https://mdsvex.pngwn.at/) (1.x): markdown with Svelte components and `{expressions}` in it.

### Callouts

```md
:::note
Plain note.
:::

:::tip[Custom title]
The bracket text is the title.
:::
```

Kinds: `note`, `tip`, `important`, `warning`, `caution`.

### Code groups and tabs

````md
:::tabs

```js [name.js]
const a = 1
```

```js [other.js]
const a = 2
```

:::
````

Each fence (or heading) inside `:::tabs` is a tab. Use ` ```lang src=./file.svelte [Name.svelte] ` to show a file that lives beside the document without copying it in.

### REPL blocks (files from disk + playground link)

A tabs block with a `kind` arg shows files that live beside the document and gets a playground link in its header, generated from their code:

```md
:::tabs(kind=svelte)

::svelte[App.svelte](src=./App.svelte)

::svelte[Button.svelte](src=./Button.svelte)

:::
```

The label is optional — `::svelte(src=./App.svelte)` uses the file name from `src`. The `::svelte src=./X [Name]` fence form works too (label also optional there). Each leaf becomes a tab showing the highlighted file. `kind=svelte` opens the files on svelte.dev, `kind=sveltelab` builds a full SvelteKit project on sveltelab.dev. Plain `:::tabs` gets no link.

### Live demo

Add `demo=true` to the container and a **Demo** tab comes first, rendering the first file as a live component — its imports resolve, so all the files in the container run together:

```md
:::tabs(kind=svelte, demo=true)

::svelte[App.svelte](src=./App.svelte)

::svelte[Button.svelte](src=./Button.svelte)

:::
```

`demo=client` defers the run to a button, for demos that touch browser globals.
