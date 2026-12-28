---
layout: doc
title: Troubleshooting
section: install
description: Every error people hit while installing Burxt, with the exact message and the fix.
---

# Troubleshooting

Each section starts with the message you see, so you can search this page for it.

## burxt: command not found

The shell cannot find the binary, almost always because `~/.local/bin` is not on your `PATH`:

```sh
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

Use `~/.zshrc` with zsh, which is the default on macOS. Run `ls ~/.local/bin/burxt` to check that
the install itself happened.

## failed to invoke cc

```
error: failed to invoke cc: No such file or directory (os error 2)
```

`burxt build` and `burxt run` link with the system C compiler, and there is none. Install one:
`sudo apt install build-essential` (Debian, Ubuntu, WSL), `sudo dnf install gcc` (Fedora),
`sudo pacman -S base-devel` (Arch), or `xcode-select --install` (macOS). `burxt check` works without
one.

## error while loading shared libraries

```
burxt: error while loading shared libraries: libffi.so.8: cannot open shared object file
```

The library may also be `libtinfo.so.6`, `libz.so.1` or `libzstd.so.1`. A minimal Linux image does
not have them. On Debian or Ubuntu:

```sh
sudo apt install -y libffi8 libtinfo6 zlib1g libzstd1
```

## No standard library found

```
error: `use "std/string.bx"` — no standard library found. Looked in:
```

The compiler looks for its library in two places only: the `BURXT_LIB` environment variable, and
`../lib/burxt` beside its own binary. It does not search anywhere else, on purpose. This happens when
only the `burxt` file was copied somewhere. Copy the library beside it:

```sh
mkdir -p ~/.local/lib/burxt
cp lib/*.bx ~/.local/lib/burxt/      # from the unpacked release folder
```

Or point at it directly: `export BURXT_LIB=/path/to/lib`.

## cannot execute binary file: Exec format error

The download is for a different processor. `uname -m` names yours: `x86_64` needs the `x86_64`
file, and `aarch64` (Linux) or `arm64` (macOS) needs the ARM one. The install command on each page
picks the right one by itself.

## macOS: "burxt" cannot be opened

A file downloaded in a browser is quarantined by macOS. Clear the mark:

```sh
xattr -d com.apple.quarantine ~/.local/bin/burxt
```

The `curl` install on the [macOS page](macos.html) avoids this.

## Windows: wsl --install fails with 0x80370102

Virtualization is switched off in the computer's firmware (BIOS or UEFI). Turn on the setting called
*Intel VT-x*, *Intel Virtualization Technology* or *AMD-V / SVM*, then run `wsl --install` again.
Microsoft's guide is [Troubleshooting WSL](https://learn.microsoft.com/windows/wsl/troubleshooting).

If the machine cannot run WSL at all, [the playground](https://play.burxt-lang.org) works in the
browser, and a native Windows build is on its way ([Windows](windows.html)).

## Docker: Permission denied in the project folder

On Linux, the container's user cannot write to a folder that only you can. Add
`--user "$(id -u):$(id -g)"` to `docker run`, as the [Docker page](docker.html#try-it-in-one-command)
does. Docker Desktop on Windows and macOS does not need it.

## Docker: Cannot connect to the Docker daemon

Docker is installed but not running. Start Docker Desktop, or on Linux
`sudo systemctl start docker`.

## Still stuck

Open an issue at [github.com/andrecorugda/burxt/issues](https://github.com/andrecorugda/burxt/issues)
with the command you ran, the full message, and the output of `uname -a` and `burxt --version`.
