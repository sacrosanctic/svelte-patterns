# How To Encapsulate Reactive State

`Standalone` State is scoped within a single `*.svelte` file.

`Direct tree` State is owned by the top-most parent and is scoped to itself and its descendants, with a one-way data flow from parent to child.

`Global` State is not owned by anyone one file, and data communication is undirected.

One way to look at these options is to say who owns the data, `Standalone` is the file itself, `Direct` is the top most parent. `Indirect` is undefined.

## Standalone

:::tabs(kind=svelte)

::svelte src=./standalone-app.svelte [App.svelte]

:::

## Action

:::tabs(kind=svelte)

::svelte src=./action-app.svelte [App.svelte]

:::

## Directed tree (graph)

### Props

:::tabs(kind=svelte)

::svelte src=./parent-child-app.svelte [App.svelte]

::svelte src=./parent-child-child.svelte [Child.svelte]

:::

### Prop Drilling

:::tabs(kind=svelte)

::svelte src=./parent-grandchild-app.svelte [App.svelte]

::svelte src=./parent-grandchild-child.svelte [Child.svelte]

::svelte src=./parent-grandchild-grandchild.svelte [Grandchild.svelte]

:::

### Load Function

### Context Api

<!--
::: code-group

<<< ./contextapi-app.svelte [App.svelte]

<<< ./contextapi-child.svelte [Child.svelte]

<<< ./contextapi-grandchild.svelte [Grandchild.svelte]

:::

<SvelteRepl name="Hello world (edited)" :files="[
	{
		name:'App.svelte',
		contents:Asdf7,
	},
	{
		name:'Child.svelte',
		contents:Asdf8,
	},
	{
		name:'Grandchild.svelte',
		contents:Asdf9,
	},
]" /> -->

### Class

## Global

### Class

### Function

### Object

### JS Module

:::tabs(kind=svelte)

::svelte src=./jsmodule-app.svelte [App.svelte]

::svelte src=./jsmodule-external.svelte.js [external.svelte.js]

:::
