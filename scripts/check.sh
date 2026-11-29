#!/bin/sh
set -eu
tsc --noEmit
node --test --test-isolation=none tests/*.test.mjs
sh scripts/build.sh
node scripts/check.mjs
