#!/bin/sh
set -eu
export NEXT_TELEMETRY_DISABLED=1
node scripts/build.mjs
sh "${KYKEON_PROJECT_CACHE:-../.next-chess-builds}/run-build.sh"
