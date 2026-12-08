#!/bin/sh
cd "$(dirname "$0")"
if ! command -v node > /dev/null 2>&1; then
  echo "Node.js is not installed on this computer."
  echo "Download it from https://nodejs.org, install it, then run start.sh again."
  exit 1
fi
exec node server.js
