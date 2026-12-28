---
layout: doc
title: Install
section: install
description: Install Burxt on Linux, macOS or Windows with one command, or use Docker. No Rust, no LLVM, no WSL.
---

# Install Burxt

Burxt is **one self-contained binary**. You do not need Rust, LLVM or anything else from this
repository's build to use it. The current release is **{{ site.burxt_version }}**.

## Pick your system

<div class="tablewrap" markdown="1">

| You are on | Do this |
|---|---|
| **[Linux](linux.html)**: Ubuntu, Debian, Fedora, Arch, x86-64 or ARM | one command in a terminal |
| **[macOS](macos.html)**: Apple silicon or Intel | one command in Terminal |
| **[Windows](windows.html)** 10 or 11 | one command in PowerShell: native, no WSL |
| **[Docker](docker.html)**, on any system | the `ghcr.io/andrecorugda/burxt` image |
| **[The browser](https://play.burxt-lang.org)**, nothing installed | the playground |
| **[From source](source.html)**, to work on the compiler | build it (this one needs Rust) |

</div>

Then, optionally, [the VS Code extension](editor.html). If something goes wrong,
[Troubleshooting](troubleshooting.html) lists every error people hit and its fix.

## The short version

**Linux or macOS**, in a terminal:

```sh
curl -fsSL https://burxt-lang.org/install.sh | sh
```

**Windows**, in PowerShell:

```powershell
irm https://burxt-lang.org/install.ps1 | iex
```

Each installs Burxt with everything it needs: the C toolchain that `burxt build` and `burxt run`
link with, and git, which `burxt add` uses for packages. Nothing needs administrator rights.

## Check that it works

Open a **new** terminal (so it sees the new PATH) and run:

```sh
burxt run ~/burxt-start/hello.bx
```

On Windows: `burxt run $HOME\burxt-start\hello.bx`. Expected output:

```
hello from Burxt
```

## Start a project

```sh
burxt new my-app
cd my-app
burxt run main.bx
burxt add star
```

Burxt is its own package manager. `burxt add` writes the dependency into `burxt.package`, fetches it,
and adds whatever that package needs, so `burxt add star` brings BMX with it.
[Packages](../packages.html) lists what exists.

## What gets installed

- On Linux and macOS, `~/.local/bin/burxt`, the compiler (about 48 MB, nearly all of it LLVM, built
  in), and `~/.local/lib/burxt/`, the standard library, which `use "std/…"` reads.
- On Windows, `%LOCALAPPDATA%\Programs\Burxt`: `burxt.exe` (about 1 MB) with its library, and
  llvm-mingw, the C toolchain.

The library has to stay beside the binary in that layout: moving only `burxt` somewhere else breaks
`use "std/…"` ([why](troubleshooting.html#no-standard-library-found)). Both installers take an
"every user on this machine" option: `--all-users` on Linux and macOS, `-AllUsers` on Windows.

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
| Windows 10 or 11, 64-bit | | `burxt-windows-x86_64.zip` |

</div>

Linux says `aarch64` where macOS says `arm64` for the same kind of processor. The file names follow
`uname` exactly, which is how the installer picks the right one. The Windows file carries no
version in its name, so `releases/latest/download/burxt-windows-x86_64.zip` always means the newest.

## Without installing anything

[play.burxt-lang.org](https://play.burxt-lang.org) runs Burxt, BMX and star programs in your browser,
with the compiler checking as you type. It is built with Burxt itself: a
[star-burxt](https://github.com/andrecorugda/star-burxt) page served by a Burxt program.

## For AI agents

A plain-text summary of these pages, with every command, is at
[/llms.txt]({{ site.baseurl }}/llms.txt).
