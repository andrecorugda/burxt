---
layout: doc
title: Install
section: install
description: How to install Burxt on Linux, macOS, Windows or Docker, step by step. No Rust and no LLVM needed.
---

# Install Burxt

Burxt is **one self-contained binary**. You do not need Rust, LLVM or anything else from this
repository's build to use it. The current release is **{{ site.burxt_version }}**.

## Pick your system

<div class="tablewrap" markdown="1">

| You are on | Do this | Steps |
|---|---|---|
| **Linux** (Ubuntu, Debian, Fedora, Arch, any x86-64 or ARM) | the install script, no `sudo` needed | [Linux](linux.html) |
| **macOS** (Apple silicon or Intel) | the install script | [macOS](macos.html) |
| **Windows 10 or 11** | WSL (Ubuntu), then the Linux steps | [Windows](windows.html) |
| **Any system with Docker** | the `ghcr.io/andrecorugda/burxt` image | [Docker](docker.html) |
| **Nothing installed at all** | the browser playground | [play.burxt-lang.org](https://play.burxt-lang.org) |
| **Working on the compiler itself** | build from source (this one needs Rust) | [From source](source.html) |

</div>

Then, optionally, [the VS Code extension](editor.html). If something goes wrong,
[Troubleshooting](troubleshooting.html) lists every error people hit and its fix.

## The short version

On Linux or macOS, in a terminal:

```sh
V={{ site.burxt_version }}
curl -fsSL https://raw.githubusercontent.com/andrecorugda/burxt/main/scripts/install.sh \
  | PREFIX="$HOME/.local" sh -s -- \
  https://github.com/andrecorugda/burxt/releases/download/v$V/burxt-$V-$(uname -s | tr 'A-Z' 'a-z')-$(uname -m).tar.gz
export PATH="$HOME/.local/bin:$PATH"
```

You also need a C compiler, because `burxt build` and `burxt run` link with it: on Debian or Ubuntu
`sudo apt install build-essential`, on macOS `xcode-select --install`. Your system's page has the
details for each.

## Check that it works

```sh
burxt --version
printf 'print("hello from Burxt");\n' > hello.bx
burxt run hello.bx
```

Expected output:

```
burxt {{ site.burxt_version }}
hello from Burxt
```

## What gets installed

- `$PREFIX/bin/burxt`: the compiler, about 48 MB, nearly all of it LLVM, built in.
- `$PREFIX/lib/burxt/`: the standard library, which `use "std/…"` reads. It has to stay beside the
  binary in that layout. Moving only `burxt` somewhere else breaks `use "std/…"`
  ([why](troubleshooting.html#no-standard-library-found)).

`PREFIX` is `$HOME/.local` in the commands above, so nothing needs administrator rights. Leave
`PREFIX` out and the script installs to `/usr/local`, which needs `sudo`.

## Downloads

Every release is on [the releases page](https://github.com/andrecorugda/burxt/releases) with a
`SHA256SUMS` file and the VS Code extension, `burxt.vsix`:

<div class="tablewrap" markdown="1">

| Your machine | `uname -s` / `uname -m` | The file |
|---|---|---|
| Linux, Intel or AMD | `Linux` / `x86_64` | `burxt-{{ site.burxt_version }}-linux-x86_64.tar.gz` |
| Linux, ARM | `Linux` / `aarch64` | `burxt-{{ site.burxt_version }}-linux-aarch64.tar.gz` |
| macOS, Apple silicon | `Darwin` / `arm64` | `burxt-{{ site.burxt_version }}-darwin-arm64.tar.gz` |
| macOS, Intel | `Darwin` / `x86_64` | `burxt-{{ site.burxt_version }}-darwin-x86_64.tar.gz` |

</div>

Linux says `aarch64` where macOS says `arm64` for the same kind of processor. The file names follow
`uname` exactly, which is what lets the install command above build the right name for you.

## Without installing anything

[play.burxt-lang.org](https://play.burxt-lang.org) runs Burxt, BMX and star programs in your browser,
with the compiler checking as you type. It is built with Burxt itself: a
[star-burxt](https://github.com/andrecorugda/star-burxt) page served by a Burxt program.

## For AI agents

A plain-text summary of these pages, with every command, is at
[/llms.txt]({{ site.baseurl }}/llms.txt).
