#!/bin/sh
set -eu

cgroup_root=/sys/fs/cgroup
# Docker starts this process at the root of the container's private cgroup.
if [ "$(cat /proc/self/cgroup)" != "0::/" ] || [ ! -f "$cgroup_root/cgroup.controllers" ]; then
    echo "Judge0 requires cgroup v2 and a private Docker cgroup namespace." >&2
    exit 1
fi

# Move the service into a leaf so controllers can be enabled for its sibling sandboxes.
mkdir -p "$cgroup_root/judge0-service" "$cgroup_root/judge0-boxes" /run/isolate/locks
printf '%s\n' "$$" > "$cgroup_root/judge0-service/cgroup.procs"
printf '%s\n' '+cpu +memory +cpuset' > "$cgroup_root/cgroup.subtree_control"
printf '%s\n' '+cpu +memory +cpuset' > "$cgroup_root/judge0-boxes/cgroup.subtree_control"

exec runuser -u judge0 -- /api/docker-entrypoint.sh "$@"
