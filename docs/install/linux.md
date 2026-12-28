---
layout: doc
title: Install on Linux
section: install
description: Install Burxt on Linux (Ubuntu, Debian, Fedora, Arch; x86-64 or ARM) in four steps, without sudo for Burxt itself.
---

# Install on Linux

For any 64-bit Linux on Intel, AMD or ARM. These steps also work inside WSL on
[Windows](windows.html). Burxt {{ site.burxt_version }}.

## Step 1: Install a C compiler

`burxt build` and `burxt run` hand the program to your system's C compiler to link it. `burxt check`
works without one.

<div class="tablewrap" markdown="1">

| Distribution | Command |
|---|---|
| Ubuntu, Debian, Linux Mint, WSL | `sudo apt update && sudo apt install -y build-essential curl` |
| Fedora, RHEL, Rocky | `sudo dnf install -y gcc curl` |
| Arch, Manjaro | `sudo pacman -S --needed base-devel curl` |

</div>

On a **minimal** Debian or Ubuntu image (a container or a trimmed server) the binary also needs five
shared libraries that a desktop already has:

```sh
sudo apt install -y libffi8 libtinfo6 zlib1g libzstd1
```

The full list is `libffi.so.8 libstdc++.so.6 libtinfo.so.6 libz.so.1 libzstd.so.1`.

## Step 2: Install Burxt

This downloads the release for your processor and installs it under your home folder, so it needs
no `sudo`:

```sh
V={{ site.burxt_version }}
curl -fsSL https://raw.githubusercontent.com/andrecorugda/burxt/main/scripts/install.sh \
  | PREFIX="$HOME/.local" sh -s -- \
  https://github.com/andrecorugda/burxt/releases/download/v$V/burxt-$V-linux-$(uname -m).tar.gz
```

It puts the compiler in `~/.local/bin/burxt` and the standard library in `~/.local/lib/burxt/`.

For every user on the machine instead, use `sudo` and the default prefix, `/usr/local`:

```sh
curl -fsSL https://raw.githubusercontent.com/andrecorugda/burxt/main/scripts/install.sh \
  | sudo sh -s -- \
  https://github.com/andrecorugda/burxt/releases/download/v$V/burxt-$V-linux-$(uname -m).tar.gz
```

## Step 3: Put it on your PATH

Skip this if you installed to `/usr/local`. For `~/.local`:

```sh
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

With zsh, use `~/.zshrc` instead of `~/.bashrc`.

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

## Installing by hand, without the script

Download the file for your machine from [the releases page](https://github.com/andrecorugda/burxt/releases),
then copy **both** the binary and the library. The library has to sit at `../lib/burxt` from the
binary:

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

## Updating and uninstalling

To **update**, run Step 2 again with the new version number.

To **uninstall**:

```sh
rm -rf ~/.local/bin/burxt ~/.local/lib/burxt
```

Use `/usr/local` in place of `~/.local` if that is where you installed it.

Next: [the VS Code extension](editor.html), or [the guide](../guide/). Problems:
[Troubleshooting](troubleshooting.html).
