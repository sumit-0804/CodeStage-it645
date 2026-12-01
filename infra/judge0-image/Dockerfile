# syntax=docker/dockerfile:1
FROM debian:trixie-slim AS isolate-build
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential libcap-dev libseccomp-dev pkg-config \
    && rm -rf /var/lib/apt/lists/*

ADD --checksum=sha256:00ffa7006e79dac51d1bd1899224cac55c9875445f4926ee083eee938eaefbb9 \
    https://codeload.github.com/ioi/isolate/tar.gz/8f185bb37f3f23e29b33b0c7727c91c13429abe3 /tmp/isolate.tar.gz
WORKDIR /build
RUN tar -xzf /tmp/isolate.tar.gz --strip-components=1 \
    && make isolate LDFLAGS=-static

FROM judge0/judge0:1.13.1@sha256:6b5d6a66aa19a8e878a52ea3c6a560afc1086734d96e2885b561fd5c6018f082
USER root
COPY --from=isolate-build /build/isolate /usr/local/bin/isolate
COPY --from=isolate-build /build/LICENSE /usr/local/share/doc/isolate/LICENSE
COPY isolate.conf /usr/local/etc/isolate
COPY --chmod=755 start-judge0.sh /usr/local/bin/start-judge0
# Isolate 2 measures CPU time for the whole cgroup whenever --cg is enabled.
RUN chmod 4755 /usr/local/bin/isolate \
    && sed -i '/--cg-timing/d' /api/app/jobs/isolate_job.rb
ENTRYPOINT ["/usr/local/bin/start-judge0"]
CMD ["/api/scripts/server"]
