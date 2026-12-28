---
layout: doc
title: Build from source
section: install
description: Build the Burxt compiler from source with Rust and LLVM 18. Only needed to work on the compiler; using Burxt needs neither.
---

# Build from source

**Only needed to work on the compiler itself.** To write Burxt programs,
[install a release](./), which needs no Rust and no LLVM.

Burxt has two compilers. The product is written in Burxt and compiles itself to a byte-identical
result. The bootstrap is written in Rust, and it is how a machine with no Burxt binary gets its
first one. That is the only reason Rust appears here.

## Step 1: Install Rust and LLVM 18

Rust from [rustup.rs](https://rustup.rs). LLVM **18 exactly**: the bindings are built for 18, so a
newer LLVM will not link.

On Debian or Ubuntu:

```sh
sudo apt install -y llvm-18-dev libpolly-18-dev libzstd-dev clang-18 build-essential
```

If your distribution has no LLVM 18 packages, `apt.llvm.org`'s script installs them. On macOS:
`brew install llvm@18`.

## Step 2: Build

```sh
git clone https://github.com/andrecorugda/burxt
cd burxt
export LLVM_SYS_181_PREFIX=/usr/lib/llvm-18     # macOS: $(brew --prefix llvm@18)
cargo build --release
./target/release/burxt --version
```

## Step 3: Run the tests

```sh
cargo test
```

It takes several minutes and covers both compilers, every fixture and the self-hosting fixpoint.

## Making a release tarball

```sh
sh scripts/release.sh          # writes dist/burxt-<version>-linux-x86_64.tar.gz and smoke-tests it
sh scripts/install.sh          # installs the newest tarball in dist/ to /usr/local
```

`release.sh` unpacks its own output into a scratch directory and compiles a program with the
*unpacked* binary before reporting success. A broken tarball fails at build time instead of on
somebody else's machine.

The repository's [`CONTRIBUTING.md`](https://github.com/andrecorugda/burxt/blob/main/CONTRIBUTING.md)
says how changes are made.
