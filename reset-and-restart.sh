#!/usr/bin/env bash
set -euo pipefail

cd /home/mon/quantum-blockchain-Genesis

echo "Stopping existing Quantum Blockchain Genesis server (if running)..."
pkill -f 'node src/index.js' || true

echo "Starting fresh server state..."
npm start