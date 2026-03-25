#!/bin/sh
set -e

echo "🚀 [entrypoint] Running prisma migrate deploy..."
prisma migrate deploy || true

echo "🔧 [entrypoint] Running schema safety checks..."
node prisma/fix.js || true

echo "🎯 [entrypoint] Starting application..."
exec node dist/src/main.js
