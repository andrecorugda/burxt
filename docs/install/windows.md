---
layout: doc
title: Install on Windows
section: install
description: Install Burxt on Windows 10 or 11 with one PowerShell command. Native burxt.exe, no WSL, no Docker, no Rust, no administrator rights.
---

# Install on Windows

Burxt {{ site.burxt_version }} runs natively on Windows 10 and Windows 11 (64-bit). One command
installs it with everything it needs. **No WSL, no Docker, no Rust, no Visual Studio, and no
administrator rights.**

## Install

Open **PowerShell** (Start menu, type `PowerShell`, press Enter) and paste:

```powershell
irm https://burxt-lang.org/install.ps1 | iex
```

It takes a minute or two the first time. When it finishes it says **Burxt is installed.**

Then open a **new** PowerShell window, so it sees the new PATH, and run:

```powershell
burxt run $HOME\burxt-start\hello.bx
```

Expected output:

```
hello from Burxt
```

`burxt` works from any folder. Use `$HOME`, not `~`, in paths you give to `burxt`: Windows
PowerShell does not expand `~` for programs.

## What it installs

<div class="tablewrap" markdown="1">

| What | Why | Size |
|---|---|---|
| Burxt: `burxt.exe` and its standard library | the compiler | under 1 MB |
| llvm-mingw (clang, a linker, Windows' C library) | `burxt build` and `burxt run` link with it | about 190 MB |
| MinGit, only if git is missing | `burxt add` and `burxt fetch` get packages with it | about 40 MB |

</div>

Everything goes into `%LOCALAPPDATA%\Programs\Burxt`, and the only setting changed is your user
`PATH`. The download is checked against the release's `SHA256SUMS` before anything is unpacked. If
clang or git is already on your PATH, it is used instead of downloaded again. Running the command
again updates Burxt and keeps the toolchain.

## Your first project, with a package

```powershell
burxt new my-app
cd my-app
burxt run main.bx
burxt add star
```

`burxt add star` writes the dependency into `burxt.package`, fetches it, and also adds
[BMX](https://bmx.burxt-lang.org), which star needs, at the version star was tested with. Then
`use "star/star.bx";` in your program. [Packages](../packages.html) lists what exists.

## For every user on the PC

To install once for every account on the computer, like `npm install -g`, open PowerShell **as
administrator** (Start menu, type `PowerShell`, right-click, *Run as administrator*) and run:

```powershell
& ([scriptblock]::Create((irm https://burxt-lang.org/install.ps1))) -AllUsers
```

That installs into `C:\Program Files\Burxt` and adds it to the system PATH.

## Options

Pass them the same way as `-AllUsers` above:

<div class="tablewrap" markdown="1">

| Option | What it does |
|---|---|
| `-AllUsers` | install for every user (needs an administrator PowerShell) |
| `-InstallDir <folder>` | install somewhere else |
| `-NoGit` | do not install git; packages then need a git of your own |
| `-NoPath` | change no settings, and print what to add to PATH instead |
| `-Version <X.Y.Z>` | exactly that release instead of the newest (Windows builds start at 1.11.0) |
| `-Uninstall` | remove Burxt and its PATH entries (add `-AllUsers` for a machine-wide install) |

</div>

## Updating, pinning a version, uninstalling

Burxt manages its own installation:

```powershell
burxt update            # the newest release
burxt update 1.14.1     # exactly 1.14.1, to stay on a known version
burxt uninstall         # remove it
```

A running `burxt.exe` cannot replace itself, so these continue in a new PowerShell window and
close when you press Enter. For an install for every user, Windows first asks for administrator
permission. Add `--dry-run` to see what would run without running it.

Uninstalling removes the Burxt folder and only the PATH entries the installer added; the rest of
your PATH is left exactly as it was. Your `burxt-start` folder and your projects are left alone.
Without the `burxt` command:

```powershell
& ([scriptblock]::Create((irm https://burxt-lang.org/install.ps1))) -Uninstall
```

## If the script is blocked

A company PC may block running scripts. Download
[install.ps1](https://burxt-lang.org/install.ps1) and run it with:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\install.ps1"
```

Or download `burxt-windows-x86_64.zip` from the
[releases page](https://github.com/andrecorugda/burxt/releases/latest), unzip it, and add its
`bin` folder to PATH. `burxt check` works with nothing else; `burxt build` and `burxt run` also need
[llvm-mingw](https://github.com/mstorsjo/llvm-mingw/releases) (the `ucrt-x86_64` zip), with its
`bin` folder on PATH.

## Other ways

- **WSL**: Burxt's Linux release runs in Ubuntu on WSL unchanged. Follow [Linux](linux.html)
  inside the Ubuntu window.
- **Docker Desktop**: `docker run --rm -v "${PWD}:/work" ghcr.io/andrecorugda/burxt run hello.bx`.
  [Docker](docker.html) has the details. A program built in the container is a Linux program.
- **Nothing installed**: [play.burxt-lang.org](https://play.burxt-lang.org) runs Burxt in the
  browser, on any machine.

Problems: [Troubleshooting](troubleshooting.html).
