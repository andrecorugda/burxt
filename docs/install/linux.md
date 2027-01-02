---
layout: doc
title: Install on Linux
section: install
description: Install Burxt on Linux (Ubuntu, Debian, Fedora, Arch; x86-64 or ARM) with one command, with its C compiler and git, no Rust.
---

# Install on Linux

For any 64-bit Linux on Intel, AMD or ARM: Ubuntu, Debian, Fedora, Arch and the rest, and inside WSL
on [Windows](windows.html). Burxt {{ site.burxt_version }}. No Rust needed.

## Install

```sh
curl -fsSL https://burxt-lang.org/install.sh | sh
```

Then open a **new** terminal and run:

```sh
burxt run ~/burxt-start/hello.bx
```

Expected output:

```
hello from Burxt
```

## What it does

1. Picks the release for your processor and checks it against the release's `SHA256SUMS`.
2. Installs the compiler to `~/.local/bin/burxt` and its standard library to `~/.local/lib/burxt/`,
   with no `sudo`.
3. Installs what is missing with your package manager (apt, dnf, pacman, zypper or apk): a C
   compiler, which `burxt build` and `burxt run` link with, git, which `burxt add` uses for
   packages, and on a minimal image the shared libraries the binary needs. This step may ask for
   your password; `--no-deps` skips it.
4. Adds `~/.local/bin` to your PATH in `~/.bashrc`, `~/.zshrc` and `~/.profile`, whichever exist.

Run the same command again to update.

## Your first project, with a package

```sh
burxt new my-app
cd my-app
burxt run main.bx
burxt add star
```

`burxt add star` writes the dependency, fetches it, and adds BMX, which star needs, at the version
star was tested with. [Packages](../packages.html) lists what exists.

## Options

Pass them after `sh -s --`, for example
`curl -fsSL https://burxt-lang.org/install.sh | sh -s -- --all-users`:

<div class="tablewrap" markdown="1">

| Option | What it does |
|---|---|
| `--all-users` | install for everyone, into `/usr/local` (uses `sudo`) |
| `--prefix DIR` | install into `DIR/bin` and `DIR/lib/burxt` |
| `--version X.Y.Z` | a particular release |
| `--no-deps` | install only Burxt, nothing from the package manager |
| `--tarball FILE` | install from a release tarball you already have |
| `--uninstall` | remove Burxt and the PATH line it added |

</div>

## Installing by hand, without the script

Download the file for your machine from [the releases page](https://github.com/andrecorugda/burxt/releases).
Unpacked, it works where it is (since 1.14.4): `./burxt-{{ site.burxt_version }}-linux-x86_64/burxt`
finds the `lib/` beside it. To install it, copy **both** the binary and the library; the library has to
sit at `../lib/burxt` from the binary:

```sh
tar xzf burxt-{{ site.burxt_version }}-linux-x86_64.tar.gz
cd burxt-{{ site.burxt_version }}-linux-x86_64
mkdir -p ~/.local/bin ~/.local/lib/burxt
cp burxt ~/.local/bin/
cp lib/*.bx ~/.local/lib/burxt/
```

To check the download first, compare it with the release's `SHA256SUMS`:

```sh
sha256sum -c SHA256SUMS --ignore-missing
```

## Updating, pinning a version, uninstalling

Burxt manages its own installation:

```sh
burxt update            # the newest release
burxt update 1.14.4     # exactly 1.14.4, to stay on a known version
burxt uninstall         # remove it
```

Each runs the install script again for the folder Burxt is in, with the same options; add
`--dry-run` to see the command without running it. Burxt 1.10.0 and older do not have these
commands: run the install command again, with `-s -- --version X.Y.Z` to pick a version.
To uninstall without the `burxt` command:

```sh
curl -fsSL https://burxt-lang.org/install.sh | sh -s -- --uninstall
```

Or by hand: `rm -rf ~/.local/bin/burxt ~/.local/lib/burxt`, with `/usr/local` in place of
`~/.local` if that is where it went.

Next: [the VS Code extension](editor.html), or [the guide](../guide/). Problems:
[Troubleshooting](troubleshooting.html).
