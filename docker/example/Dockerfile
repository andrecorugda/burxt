# syntax=docker/dockerfile:1
# Two stages: compile in the build image, ship the one binary on the runtime image.
#
#     docker build -t burxt-example docker/example
#     docker run --rm --init -p 8080:8080 burxt-example
#     curl http://127.0.0.1:8080/total
#
# `--init` because a program running as process 1 ignores the signal `docker stop` sends.
#
# To use images you built yourself instead of published ones:
#     --build-arg BUILD_IMAGE=burxt --build-arg RUNTIME_IMAGE=burxt-runtime
ARG BUILD_IMAGE=ghcr.io/andrecorugda/burxt:1.10.0
ARG RUNTIME_IMAGE=ghcr.io/andrecorugda/burxt-runtime:1.10.0

FROM ${BUILD_IMAGE} AS build
COPY server.bx /work/server.bx
RUN burxt build server.bx -o server

FROM ${RUNTIME_IMAGE}
COPY --from=build /work/server /app/server
EXPOSE 8080
ENTRYPOINT ["/app/server"]
