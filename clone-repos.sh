#!/bin/bash
# Подставьте свои URL и выполните: chmod +x clone-repos.sh && ./clone-repos.sh

set -e
cd "$(dirname "$0")"

# Замените your-org на ваш GitHub org/username и укажите реальный URL для backend
FRONT_URL="https://github.com/Apleon/technohaos-front.git"
BACK_URL="https://github.com/Apleon/technohaos-backend.git"
ADMIN_URL="https://github.com/Apleon/technohaos-admin.git"

rm -rf front/.git back/.git admin/.git 2>/dev/null || true
rm -rf front/* back/* admin/* 2>/dev/null || true

git clone "$FRONT_URL" front
git clone "$BACK_URL" back
git clone "$ADMIN_URL" admin

echo "Done: front, back, admin"
