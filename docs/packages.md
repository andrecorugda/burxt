---
layout: default
title: Packages
section: packages
description: "Every Burxt package that exists, with the one line each needs to be used."
---


# Packages

A Burxt package is **a git repository with a tag**. There is no registry to publish to and no account to create: the URL is the package's name, so nothing central has to agree that it exists. This page is the index — somewhere to look, which is the only part a list cannot replace.

To use one, run `burxt add` inside your project (`burxt new <name>` makes one). It writes the line into `burxt.package`, picks the newest version, fetches it, and adds whatever that package needs, so `burxt add star` brings BMX with it:

```sh
burxt new my-app
cd my-app
burxt add star
```

To move a package to its newest version, or to a version you name, use `burxt update` with its name. What the new version needs moves with it, as `burxt add` adds it; the rest of your `burxt.package` is left as you wrote it:

```sh
burxt update star           # the newest star, and the BMX it needs
burxt update star v0.4.0    # exactly v0.4.0
```

A build never touches the network. `burxt add`, `burxt update` and `burxt fetch` are the only commands that do, and only when you run them. Writing the `dependency` line by hand and running `burxt fetch` does the same thing.

## bmx

The BMX markup format — a parser and conformance suite, with the Burxt implementation under `burxt/`.

```sh
burxt add https://github.com/andrecorugda/bmx burxt-0.12.2
```

which writes:

```
dependency  bmx  https://github.com/andrecorugda/bmx  burxt-0.12.2
```

Then `use "bmx/<file>.bx";` from anywhere in your program. [The repository](https://github.com/andrecorugda/bmx).

> Declares no `burxt.package` of its own. It resolves anyway — a package import is a path join under the fetched directory — so this is a note rather than a warning.

## star

Components for Burxt: a `.sbmx` document is a component, and the generator turns one into Burxt source the compiler then judges. It needs BMX, which `burxt add` adds by itself.

```sh
burxt add https://github.com/andrecorugda/star-burxt v0.4.0
```

which writes:

```
dependency  star  https://github.com/andrecorugda/star-burxt  v0.4.0
```

Then `use "star/<file>.bx";` from anywhere in your program. [The repository](https://github.com/andrecorugda/star-burxt).

## What you get for free, without any of this

The standard library is **not** a package. `lib/` ships beside the compiler and `use "std/string.bx";` reaches it with nothing declared and nothing fetched — which is why it resolves against exactly three roots, `BURXT_LIB`, the `lib/burxt` of the installation the running binary belongs to, and the `lib/` of an unpacked release archive beside it, and no others. A dependency you did not ask for is a dependency you cannot review.

## Publishing one

Tag a repository. That is the whole procedure — there is nothing to upload and nobody to ask. Two things make yours pleasant to depend on:

- **Declare a `burxt.package`** with a `name` and a `version`, so your package states its own identity rather than being known only by the URL somebody typed.
- **Mark your interface `public`.** Everything is visible inside a package; only `public` declarations are reachable from a package that depends on yours, so what you do not mark stays yours to change. `burxt review --semver` then answers mechanically whether your next tag is a patch, a minor or a major.

To be found, add the **`burxt-lang`** topic to your repository. [github.com/topics/burxt-lang](https://github.com/topics/burxt-lang) is then an index GitHub maintains for you, and it costs one command:

```sh
gh repo edit --add-topic burxt-lang
```

To be listed here as well, open a pull request adding an entry to `scripts/site-packages.bx`. The list is authored rather than scraped, because a page a reader trusts should not contain whatever a search happened to return.

