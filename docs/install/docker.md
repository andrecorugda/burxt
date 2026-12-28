---
layout: doc
title: Docker
section: install
description: Run, build and deploy Burxt programs with Docker on Linux, macOS or Windows, using the ghcr.io/andrecorugda/burxt image.
---

# Docker

Two images: **`burxt`**, the compiler with the C toolchain it links with, and **`burxt-runtime`**,
a base for running the program you compiled. Their sources are in
[`docker/`](https://github.com/andrecorugda/burxt/tree/main/docker).

## Before you start

You need Docker installed and running:

<div class="tablewrap" markdown="1">

| System | Install |
|---|---|
| Linux | Docker Engine: [docs.docker.com/engine/install](https://docs.docker.com/engine/install/), or `sudo apt install docker.io` on Ubuntu |
| macOS | [Docker Desktop for Mac](https://docs.docker.com/desktop/setup/install/mac-install/) |
| Windows | [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/), or WSL's own `wslc` ([Windows](windows.html#b-docker-desktop)) |

</div>

Check it with `docker version`. Then make a test program:

```sh
printf 'print("hello from Burxt");\n' > hello.bx
```

The image is published in two places, with the same contents under the same tags:
`ghcr.io/andrecorugda/burxt` and `andrecorugda2023/burxt` on Docker Hub.

## Try it in one command

In the folder holding `hello.bx`, on **Linux or macOS**:

```sh
docker run --rm -v "$PWD:/work" --user "$(id -u):$(id -g)" ghcr.io/andrecorugda/burxt run hello.bx
```

`--user` runs the compiler as you: the image's own user cannot read a folder only you can, and
`run` writes the program it builds into that folder.

On **Windows**, in PowerShell (`--user` is not needed there):

```powershell
docker run --rm -v "${PWD}:/work" ghcr.io/andrecorugda/burxt run hello.bx
```

and in Command Prompt:

```bat
docker run --rm -v "%cd%:/work" ghcr.io/andrecorugda/burxt run hello.bx
```

Expected output: `hello from Burxt`.

To avoid typing the whole command each time on Linux or macOS, add an alias to `~/.bashrc` or
`~/.zshrc`:

```sh
alias burxt='docker run --rm -v "$PWD:/work" --user "$(id -u):$(id -g)" ghcr.io/andrecorugda/burxt'
```

Then `burxt run hello.bx` works as if it were installed.

## Build a program

```sh
docker run --rm -v "$PWD:/work" --user "$(id -u):$(id -g)" \
  ghcr.io/andrecorugda/burxt build hello.bx -o hello
```

`--user` makes the executable yours. It is a Linux executable for the image's architecture. The
example server and a hello-world built this way loaded nothing but libc, and asked for no symbol
newer than glibc 2.34.

The standard library is inside the image, so `use "std/http.bx";` works as written. `std/tls.bx`
links OpenSSL, which you name after the source file: `build app.bx -o app -lssl -lcrypto`. That
needs the OpenSSL development files, which the image built from `docker/burxt` has and the images
published with a `v` tag (see below) were not given. `burxt fetch` needs git, which neither carries.

## Deploy in two stages

Compile in one image and ship the binary on the other. This is
[`docker/example/`](https://github.com/andrecorugda/burxt/tree/main/docker/example), a small HTTP
server:

```dockerfile
FROM ghcr.io/andrecorugda/burxt:1.10.0 AS build
COPY server.bx /work/server.bx
RUN burxt build server.bx -o server

FROM ghcr.io/andrecorugda/burxt-runtime:1.10.0
COPY --from=build /work/server /app/server
EXPOSE 8080
ENTRYPOINT ["/app/server"]
```

```sh
docker build -t shop docker/example
docker run --rm --init -p 8080:8080 shop
curl http://127.0.0.1:8080/total      # 59.97
```

`--init` is there because a program running as process 1 ignores the signal `docker stop` sends.

To build both images yourself, from a clone of the repository:

```sh
docker build --build-arg BURXT_VERSION=1.10.0 -t burxt docker/burxt
docker build -t burxt-runtime docker/runtime
docker build --build-arg BUILD_IMAGE=burxt --build-arg RUNTIME_IMAGE=burxt-runtime \
  -t shop docker/example
```

## A smaller runtime image

`burxt-runtime` is Debian slim because part of the standard library runs commands through a shell:
`std/os.bx`, and functions in `std/files.bx` such as `file_exists`. **In an image with no shell,
`file_exists` answers `false` for a file that is there, and reports no error.**

A program that uses neither can ship on `gcr.io/distroless/base-debian13:nonroot` instead.

## Sizes

Measured for 1.10.0 on linux/amd64 from each image's filesystem, in MB (compressed with gzip):

<div class="tablewrap" markdown="1">

| Image | Unpacked | Compressed |
|---|---|---|
| `burxt` | 398 | 139 |
| `burxt-runtime` | 81 | 31 |
| the example server | 81 | 31 |
| distroless base, for comparison | 24 | 10 |

</div>

The example's executable is 130 KB of that.

## Tags and releases

A tag names the Burxt release inside the image:

<div class="tablewrap" markdown="1">

| Tag | What it is |
|---|---|
| `1.10.0` | that release |
| `1.10` | the newest patch of 1.10 |
| `latest` | the newest release |

</div>

Before 1.10.0's images were published from `docker/`, `ghcr.io/andrecorugda/burxt` alone existed,
tagged `v1.1.0` to `v1.10.0` with a leading `v`; those tags stay, and the plain ones above start at
1.10.0.

Releases from `docker/` go to two registries under the same tags: GitHub's, as
`ghcr.io/andrecorugda/burxt` and `ghcr.io/andrecorugda/burxt-runtime`, and Docker Hub, as
`andrecorugda2023/burxt` and `andrecorugda2023/burxt-runtime`. The same image is behind both names.

## Editor support

The [VS Code extension](editor.html) runs a compiler where the editor's files are. A compiler
inside a `docker run` is not that: install Burxt locally, or open the project in a dev container
that has it.
