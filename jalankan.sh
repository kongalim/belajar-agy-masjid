#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
if [ ! -d node_modules ]; then
  echo "Memasang dependensi..."
  npm install
fi
echo "Menjalankan SIKAA dengan database lokal..."
npm start
