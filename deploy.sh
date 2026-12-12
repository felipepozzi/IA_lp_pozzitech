#!/bin/bash
# Deploy — Pozzitech Landing Page
# /var/www/pozzitech/deploy.sh

set -e

PROJECT_DIR="/var/www/pozzitech"
PROJECT_NAME="Pozzitech Landing Page"

echo "🚀 Iniciando deploy: $PROJECT_NAME"
echo "📁 Diretório: $PROJECT_DIR"
echo "⏰ $(date '+%d/%m/%Y %H:%M:%S')"
echo "---"

cd "$PROJECT_DIR"

echo "📥 Atualizando código (git pull)..."
git pull origin main

echo "🔗 Verificando links dos Trabalhos (só avisa, não bloqueia)..."
node "$PROJECT_DIR/landing-pozzitech/scripts/check-links.js" || true

echo "🐳 Reiniciando containers..."
docker compose down
docker compose up -d --build

echo "---"
echo "✅ Status dos containers:"
docker compose ps

echo "---"
echo "⏳ Aguardando container ficar healthy (máx. 60s)..."
for i in $(seq 1 30); do
  status=$(docker inspect --format '{{.State.Health.Status}}' pozzitech_latest 2>/dev/null || echo "unknown")
  [ "$status" = "healthy" ] && break
  sleep 2
done
echo "   Status: ${status:-unknown}"

echo "---"
echo "📣 IndexNow (Bing) — notificando URLs do sitemap (best-effort)..."
bash "$PROJECT_DIR/scripts/indexnow-ping.sh" || true

echo "---"
echo "✅ Deploy concluído: $PROJECT_NAME"
