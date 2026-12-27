# syntax=docker/dockerfile:1
# The RUNTIME base for a compiled Burxt program. There is no Burxt in it: a compiled program is a
# native executable that loads libc, plus OpenSSL if it uses `std/tls.bx`.
#
#     docker build -t burxt-runtime docker/runtime
#
# Base: debian:trixie-slim, not distroless, although distroless is smaller. `std/os.bx` and parts
# of `std/files.bx` run commands through `/bin/sh` (`file_exists` is `test -e`), and in an image
# with no shell `file_exists` answers false for a file that is there, without any error. A program
# that uses neither can use `gcr.io/distroless/base-debian13:nonroot` instead.
#
# trixie to match the build image, so a program never meets an older glibc than it was linked with.
FROM debian:trixie-slim
ARG BURXT_VERSION
LABEL org.opencontainers.image.title="burxt-runtime" \
      org.opencontainers.image.description="Base image for running compiled Burxt programs" \
      org.opencontainers.image.source="https://github.com/andrecorugda/burxt" \
      org.opencontainers.image.version="${BURXT_VERSION}" \
      org.opencontainers.image.licenses="MIT OR Apache-2.0"

RUN apt-get update \
    && apt-get install -y --no-install-recommends libssl3t64 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN useradd --uid 1000 --user-group --no-create-home --shell /usr/sbin/nologin app \
    && mkdir /app \
    && chown app:app /app
USER 1000:1000
WORKDIR /app
