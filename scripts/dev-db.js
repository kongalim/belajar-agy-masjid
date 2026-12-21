/**
 * Menjalankan API server + Vite bersamaan untuk development.
 * Tidak memakai dependensi tambahan.
 */
import { spawn } from 'node:child_process';

const children = [];

function start(name, command, args) {
  const child = spawn(command, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  child.on('exit', (code) => {
    if (code && code !== 0) console.error(`[${name}] keluar dengan kode ${code}`);
  });
  children.push(child);
  return child;
}

start('api', process.execPath, ['server.js', '--api-only', '--port', '3001']);
start('vite', process.execPath, ['node_modules/vite/bin/vite.js', '--host']);

function stop() {
  for (const child of children) child.kill();
  process.exit(0);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
