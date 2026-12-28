---
layout: doc
title: Install on Windows
section: install
description: Install Burxt on Windows 10 or 11, through WSL (Ubuntu) or Docker Desktop, step by step. No Rust needed.
---

# Install on Windows

Burxt {{ site.burxt_version }} runs on Windows 10 (version 2004 or later) and Windows 11 in one of
three ways. **Rust is not needed for any of them.**

<div class="tablewrap" markdown="1">

| Way | What you install | Good for |
|---|---|---|
| **A. WSL** (recommended) | Ubuntu inside Windows, from Microsoft | everyday use, `burxt build`, editors |
| **B. Docker Desktop** | Docker Desktop | if you already use Docker |
| **C. The browser** | nothing | trying the language on any machine |

</div>

**A native `burxt.exe`, with no WSL and no Docker, is being built.** Programs and the compiler
itself have already been measured running natively on Windows. Until it is released, use one of
the ways below. This page will say when it ships.

## A. WSL (recommended)

WSL, the Windows Subsystem for Linux, runs Ubuntu inside Windows. It is made by Microsoft and is free.
Burxt's Linux release runs in it unchanged.

### Step 1: Install WSL and Ubuntu

Open **PowerShell as Administrator** (Start menu, type `PowerShell`, right-click, *Run as
administrator*) and run:

```powershell
wsl --install
```

Restart Windows when it asks. After the restart Ubuntu opens and asks for a user name and password
for Linux. They do not have to match your Windows ones.

If WSL was already installed, `wsl --install -d Ubuntu` adds Ubuntu.

### Step 2: Open Ubuntu

From the Start menu, open **Ubuntu**. Every command from here on is typed in that window, not in
PowerShell.

### Step 3: Install a C compiler

```sh
sudo apt update && sudo apt install -y build-essential curl
```

### Step 4: Install Burxt

```sh
V={{ site.burxt_version }}
curl -fsSL https://raw.githubusercontent.com/andrecorugda/burxt/main/scripts/install.sh \
  | PREFIX="$HOME/.local" sh -s -- \
  https://github.com/andrecorugda/burxt/releases/download/v$V/burxt-$V-linux-x86_64.tar.gz
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### Step 5: Check that it works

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

### Your Windows files, and an editor

Your Windows drives are under `/mnt/c`, `/mnt/d` and so on, so `cd /mnt/c/Users/<you>/Documents`
reaches your Documents folder. Programs run faster from your Linux home folder (`cd ~`).

For **VS Code**, install the *WSL* extension, then run `code .` in the Ubuntu window. The editor
opens on the Linux side, where Burxt is, and [the Burxt extension](editor.html) works there.

## B. Docker Desktop

If Docker Desktop is installed and running, nothing else is needed. In **PowerShell**, in the folder
holding `hello.bx`:

```powershell
docker run --rm -v "${PWD}:/work" ghcr.io/andrecorugda/burxt run hello.bx
```

In the older **Command Prompt** (`cmd`):

```bat
docker run --rm -v "%cd%:/work" ghcr.io/andrecorugda/burxt run hello.bx
```

`burxt build` inside the container makes a **Linux** program, which runs in WSL or a Linux container
rather than directly on Windows. [Docker](docker.html) covers building and deploying.

WSL itself also includes a container command, `wslc`, which runs the same image without Docker
Desktop:

```powershell
wsl --update
wslc run --rm -v "${PWD}:/work" ghcr.io/andrecorugda/burxt run hello.bx
```

That still uses WSL underneath.

## C. The browser

[play.burxt-lang.org](https://play.burxt-lang.org) runs Burxt programs in the browser, with nothing
installed. It works on any machine that has a modern browser, including old or low-powered ones.

Problems: [Troubleshooting](troubleshooting.html).
