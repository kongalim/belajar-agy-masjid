#!/usr/bin/env bash
# Membuat arsip rilis statis (siap diunggah ke GitHub Releases atau dibagikan).
# Pemakaian: bash scripts/build-release.sh 1.0.0
set -euo pipefail

version="${1:-}"
if [[ -z "$version" ]]; then
  echo "Usage: bash scripts/build-release.sh <versi>, contoh: 1.0.0" >&2
  exit 1
fi

cd "$(dirname "$0")/.."

npm run build

mkdir -p release
archive="release/sikaa-v${version}.zip"
rm -f "$archive"
zip -rq "$archive" dist

echo "Rilis siap: $archive"
echo "Langkah berikutnya: git tag -a v${version} -m 'Rilis ${version}' && git push origin master --tags"
echo "Lalu unggah $archive ke GitHub Releases."
