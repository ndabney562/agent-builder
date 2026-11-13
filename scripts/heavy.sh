#!/bin/sh
# heavy.sh <name> -- <command...>: on Noah's Mac, run a heavy test through agent-rules heavy-guard
# (one heavy job on the Mac at a time, waits out load spikes, never skips; exit code unchanged).
# Where heavy-guard isn't installed (CI, other machines) the command runs directly.
[ "$2" = "--" ] || { echo "usage: sh scripts/heavy.sh <name> -- <command...>" >&2; exit 2; }
g="${HEAVY_GUARD_BIN:-$HOME/agent-rules/scripts/heavy-guard}"
[ -x "$g" ] && exec "$g" "$@"
shift 2
exec "$@"
