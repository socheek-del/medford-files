#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
npm test
if [ "${1:-}" != "--check" ]; then
  exec npm start
fi
