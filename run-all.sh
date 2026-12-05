#!/usr/bin/env bash
set -e

cleanup() {
  echo ""
  echo "Зупиняю сервіси..."
  kill 0 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "1. Запускаю PetTracker (http://localhost:5120)..."
dotnet run --project /Users/sofia/repos/Invalides.Api/PetTracker.csproj --launch-profile http &

echo "2. Запускаю задача_1 (http://localhost:5150 ; https://localhost:7150)..."
dotnet run --project /Users/sofia/repos/Invalides.Api/задача_1/задача_1/задача_1.csproj --urls "http://localhost:5150;https://localhost:7150" &

echo "3. Запускаю petcare-frontend (http://localhost:5173)..."
(cd /Users/sofia/repos/Invalides.Api/petcare-frontend && npm run dev) &

wait
