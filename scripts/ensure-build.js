/** Build otomatis hanya jika folder dist/ belum ada (dipakai oleh npm start). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const indexFile = path.join(root, 'dist', 'index.html');

if (!fs.existsSync(indexFile)) {
  console.log('Build pertama belum ada. Menjalankan npm run build...');
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npm, ['run', 'build'], {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
