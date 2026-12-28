---
layout: doc
title: Editor support
section: install
description: Install the Burxt VS Code extension (highlighting, live diagnostics, hover, Run button), plus Neovim and Helix configs.
---

# Editor support

## VS Code

The extension gives highlighting, live diagnostics from the compiler itself, hover, and a **Run**
button in the editor's title bar (or `Ctrl+F5`). It uses the `burxt` you installed, so
[install Burxt](./) first.

### Step 1: Download the extension

Download `burxt.vsix` from [the latest release](https://github.com/andrecorugda/burxt/releases/latest),
or in a terminal:

```sh
curl -fsSLO https://github.com/andrecorugda/burxt/releases/download/v{{ site.burxt_version }}/burxt.vsix
```

### Step 2: Install it

```sh
code --install-extension burxt.vsix
```

Or in VS Code: open the Extensions view, click `…`, choose **Install from VSIX…**, and pick the file.

### Step 3: Open a `.bx` file

The file is coloured, and an error shows as a red underline as you type.

If VS Code cannot find the compiler, set **`burxt.path`** in Settings to the full path of `burxt`,
for example `/home/you/.local/bin/burxt`. When the setting is empty, the extension uses a `burxt`
built in the workspace (`target/release` or `target/debug`, whichever is newer) and otherwise the
one on your `PATH`.

### On Windows with WSL, or over SSH

The extension runs the compiler, so it has to run where Burxt is installed. On Windows, install the
*WSL* extension and open the folder from the Ubuntu window with `code .`. Then install
`burxt.vsix` in that WSL window. It is the same for *Remote - SSH* and dev containers.

## Neovim and Helix

Configuration files for diagnostics through `burxt lsp` are in the repository:
[`editors/nvim/burxt.lua`](https://github.com/andrecorugda/burxt/blob/main/editors/nvim/burxt.lua)
and [`editors/helix/languages.toml`](https://github.com/andrecorugda/burxt/blob/main/editors/helix/languages.toml).
They give diagnostics but not highlighting yet.

## Any other editor

`burxt lsp` is a language server on standard input and output, and `burxt check --json file.bx`
prints diagnostics with line and column for tools that do not speak LSP.
