# syntax=docker/dockerfile:1
# The BUILD image: a released Burxt compiler and what `burxt build` needs around it.
#
#     docker build --build-arg BURXT_VERSION=1.10.0 -t burxt docker/burxt
#     docker run --rm -v "$PWD:/work" burxt run hello.bx
#
# Nothing is compiled here. The release tarball is downloaded, checked against the release's
# SHA256SUMS, and unpacked. The build context is this directory and nothing in it is copied.
#
# Base: debian:trixie-slim. The Linux tarballs are built on Ubuntu 24.04 and need glibc 2.39;
# bookworm ships 2.36, so it cannot run them. trixie is the oldest Debian stable that can.

# The download runs on the build machine's own platform, so it is never emulated.
FROM --platform=$BUILDPLATFORM debian:trixie-slim AS fetch
ARG BURXT_VERSION
ARG TARGETARCH
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*
RUN set -eu; \
    [ -n "${BURXT_VERSION}" ] || { echo "pass --build-arg BURXT_VERSION=x.y.z" >&2; exit 1; }; \
    case "${TARGETARCH}" in \
        amd64) arch=x86_64 ;; \
        arm64) arch=aarch64 ;; \
        *) echo "no Burxt release for TARGETARCH='${TARGETARCH}' (amd64 and arm64 only; the classic builder does not set it, so use BuildKit)" >&2; exit 1 ;; \
    esac; \
    name="burxt-${BURXT_VERSION}-linux-${arch}"; \
    base="https://github.com/andrecorugda/burxt/releases/download/v${BURXT_VERSION}"; \
    mkdir /fetch; cd /fetch; \
    curl -fsSL --retry 3 -O "${base}/${name}.tar.gz"; \
    curl -fsSL --retry 3 -O "${base}/SHA256SUMS"; \
    grep " ${name}.tar.gz\$" SHA256SUMS > wanted; \
    sha256sum -c wanted; \
    tar xzf "${name}.tar.gz" --no-same-owner; \
    mkdir -p /out/bin /out/lib/burxt; \
    cp "${name}/burxt" /out/bin/burxt; \
    cp "${name}"/lib/*.bx /out/lib/burxt/

FROM debian:trixie-slim
ARG BURXT_VERSION
LABEL org.opencontainers.image.title="burxt" \
      org.opencontainers.image.description="The Burxt compiler, with the C toolchain it links with" \
      org.opencontainers.image.source="https://github.com/andrecorugda/burxt" \
      org.opencontainers.image.version="${BURXT_VERSION}" \
      org.opencontainers.image.licenses="MIT OR Apache-2.0"

# gcc and libc6-dev: `burxt build` writes an object file and links it by running `cc`.
# libffi8, libstdc++6, libtinfo6, zlib1g, libzstd1: what the compiler binary itself loads. Named
#   rather than left to arrive as somebody else's dependency.
# libssl-dev: `std/tls.bx` is linked with `-lssl -lcrypto`.
# `burxt fetch` runs git, which is deliberately not here: a build never touches the network.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       gcc libc6-dev libffi8 libstdc++6 libtinfo6 zlib1g libzstd1 libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# /usr/local/bin/burxt finds its standard library at /usr/local/lib/burxt, so `use "std/..."` works
# with no environment variable.
COPY --from=fetch /out/ /usr/local/

# uid 1000 is the usual first user on a Linux host, so files written into a mounted directory
# usually belong to you. Where it is not you, pass `--user "$(id -u):$(id -g)"`.
RUN useradd --uid 1000 --user-group --no-create-home --shell /bin/sh burxt \
    && mkdir /work \
    && chown burxt:burxt /work
USER 1000:1000
WORKDIR /work

RUN burxt --version

ENTRYPOINT ["/usr/local/bin/burxt"]
