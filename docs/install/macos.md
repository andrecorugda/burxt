---
layout: doc
title: Install on macOS
section: install
description: Install Burxt on macOS (Apple silicon or Intel) in four steps.
---

# Install on macOS

For Apple silicon (M1 and later) and Intel Macs. Burxt {{ site.burxt_version }}. The macOS binary
links only what Apple ships, so nothing beyond the command line tools is needed.

## Step 1: Install the command line tools

They provide the C compiler and linker that `burxt build` and `burxt run` use:

```sh
xcode-select --install
```

If they are already installed, this says so and changes nothing.

## Step 2: Install Burxt

This picks the right download for your Mac and installs under your home folder, without `sudo`:

```sh
V={{ site.burxt_version }}
curl -fsSL https://raw.githubusercontent.com/andrecorugda/burxt/main/scripts/install.sh \
  | PREFIX="$HOME/.local" sh -s -- \
  https://github.com/andrecorugda/burxt/releases/download/v$V/burxt-$V-darwin-$(uname -m).tar.gz
```

`uname -m` is `arm64` on Apple silicon and `x86_64` on Intel, and those are the release file names.

## Step 3: Put it on your PATH

macOS uses zsh by default:

```sh
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

## Step 4: Check that it works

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

## If macOS blocks the binary

A file downloaded in a **browser** carries a quarantine mark, and macOS may refuse to open it. The
`curl` install above does not set that mark. If you downloaded the tarball in a browser, clear the
mark:

```sh
xattr -d com.apple.quarantine ~/.local/bin/burxt
```

## Updating and uninstalling

To **update**, run Step 2 again with the new version number. To **uninstall**:

```sh
rm -rf ~/.local/bin/burxt ~/.local/lib/burxt
```

Installing by hand works as it does [on Linux](linux.html#installing-by-hand-without-the-script),
with the `darwin` file. Problems: [Troubleshooting](troubleshooting.html).
