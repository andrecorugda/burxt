---
layout: doc
title: Install on macOS
section: install
description: Install Burxt on macOS (Apple silicon or Intel) with one command.
---

# Install on macOS

For Apple silicon (M1 and later) and Intel Macs. Burxt {{ site.burxt_version }}. The macOS binary
links only what Apple ships. No Rust and no Homebrew needed.

## Install

Open **Terminal** and paste:

```sh
curl -fsSL https://burxt-lang.org/install.sh | sh
```

If Apple's command line tools (the C compiler) are not installed yet, a window opens asking to
install them. Click **Install**, wait for it to finish, and run the same command again.

Then open a **new** Terminal window and run:

```sh
burxt run ~/burxt-start/hello.bx
```

Expected output:

```
hello from Burxt
```

The installer picks the build for your Mac, checks it against the release's `SHA256SUMS`, installs
to `~/.local` without `sudo`, and adds it to your PATH in `~/.zshrc`. Run it again to update. The
options are the same as [on Linux](linux.html#options), such as `--all-users` and `--uninstall`.

## Your first project, with a package

```sh
burxt new my-app
cd my-app
burxt run main.bx
burxt add star
```

`burxt add star` writes the dependency, fetches it, and adds BMX, which star needs.

## If macOS blocks the binary

A file downloaded in a **browser** carries a quarantine mark, and macOS may refuse to open it. The
`curl` install above does not set that mark. If you downloaded the tarball in a browser, clear the
mark:

```sh
xattr -d com.apple.quarantine ~/.local/bin/burxt
```

## Updating, pinning a version, uninstalling

Burxt manages its own installation:

```sh
burxt update            # the newest release
burxt update 1.12.0     # exactly 1.12.0, to stay on a known version
burxt uninstall         # remove it
```

Each runs the install script again for the folder Burxt is in, with the same options; add
`--dry-run` to see the command without running it. Burxt 1.10.0 and older do not have these
commands: run the install command again, with `-s -- --version X.Y.Z` to pick a version.
To uninstall without the `burxt` command:

```sh
curl -fsSL https://burxt-lang.org/install.sh | sh -s -- --uninstall
```

Installing by hand works as it does [on Linux](linux.html#installing-by-hand-without-the-script),
with the `darwin` file. Problems: [Troubleshooting](troubleshooting.html).
