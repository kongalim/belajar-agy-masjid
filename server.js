/**
 * SIKAA Local Server
 * ------------------
 * Menyajikan hasil build (dist/) + API penyimpanan lokal.
 * Data disimpan di file SQLite di komputer masjid (default: data/sikaa.db).
 *
 * Jalankan: npm start
 * Opsi:
 *   --api-only        hanya menjalankan API (dipakai bersama Vite saat dev)
 *   --port 3001       ganti port
 *   HOST=0.0.0.0      izinkan akses dari perangkat lain di jaringan lokal
 *   DB_PATH=/path/db  ganti lokasi file database
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

function argValue(flag, fallback) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const apiOnly = args.includes('--api-only');
const PORT = Number(argValue('--port', process.env.PORT || (apiOnly ? 3001 : 3000)));
const HOST = process.env.HOST || '127.0.0.1';
const DB_PATH = process.env.DB_PATH || path.join(ROOT, 'data', 'sikaa.db');
const DIST_DIR = path.join(ROOT, 'dist');

// Nama logis di browser -> kunci penyimpanan yang dipakai aplikasi.
const DATA_KEYS = {
  settings: 'sikaa_settings_v2',
  transactions: 'sikaa_transactions_v2',
  assets: 'sikaa_assets_v2',
  officers: 'sikaa_officers_v2',
  jumatSchedule: 'sikaa_jumat_schedule_v2',
  agenda: 'sikaa_agenda_v2',
  dailyOfficers: 'sikaa_daily_officers_v2'
};

/** Pilih SQLite bawaan Node; fallback ke file JSON jika Node lama. */
async function createStore() {
  try {
    const { DatabaseSync } = await import('node:sqlite');
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    const db = new DatabaseSync(DB_PATH);
    db.exec(`CREATE TABLE IF NOT EXISTS app_data (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);
    const getStmt = db.prepare('SELECT value FROM app_data WHERE key = ?');
    const setStmt = db.prepare(`INSERT INTO app_data (key, value, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`);
    const allStmt = db.prepare('SELECT key, value FROM app_data');

    return {
      type: 'sqlite',
      get(key) {
        const row = getStmt.get(key);
        return row ? row.value : null;
      },
      set(key, value) {
        setStmt.run(key, value, new Date().toISOString());
      },
      all() {
        const out = {};
        for (const row of allStmt.all()) out[row.key] = row.value;
        return out;
      },
      close() {
        db.close();
      }
    };
  } catch (err) {
    const jsonPath = DB_PATH.replace(/\.db$/i, '.json');
    console.warn(`SQLite tidak tersedia (${err.message}). Fallback ke file JSON: ${jsonPath}`);
    const read = () => {
      try {
        return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      } catch {
        return {};
      }
    };
    return {
      type: 'json',
      get(key) {
        return read()[key] ?? null;
      },
      set(key, value) {
        const data = read();
        data[key] = value;
        fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
        fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
      },
      all() {
        return read();
      },
      close() {}
    };
  }
}

const store = await createStore();

function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => {
      chunks.push(chunk);
      if (Buffer.concat(chunks).length > 15 * 1024 * 1024) reject(new Error('Ukuran data terlalu besar'));
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function readData() {
  const raw = store.all();
  const out = {};
  for (const [name, key] of Object.entries(DATA_KEYS)) {
    const value = raw[key];
    if (value == null) {
      out[name] = null;
      continue;
    }
    try {
      out[name] = JSON.parse(value);
    } catch {
      out[name] = null;
    }
  }
  return out;
}

function writeData(payload) {
  for (const [name, key] of Object.entries(DATA_KEYS)) {
    if (!Object.prototype.hasOwnProperty.call(payload, name)) continue;
    const value = payload[name];
    if (value === null || value === undefined) continue;
    store.set(key, JSON.stringify(value));
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function serveStatic(res, pathname) {
  let relative = decodeURIComponent(pathname);
  if (!relative || relative === '/') relative = '/index.html';

  const target = path.resolve(DIST_DIR, `.${relative}`);
  if (target !== DIST_DIR && !target.startsWith(DIST_DIR + path.sep)) {
    sendJson(res, 403, { error: 'Akses ditolak' });
    return;
  }

  let file = target;
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    if (!path.extname(relative)) {
      file = path.join(DIST_DIR, 'index.html');
    } else {
      sendJson(res, 404, { error: 'File tidak ditemukan' });
      return;
    }
  }

  if (!fs.existsSync(file)) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Folder dist/ belum ada. Jalankan: npm run build');
    return;
  }

  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-cache'
  });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (url.pathname.startsWith('/api/')) {
      if (url.pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, { ok: true, storage: store.type, dbPath: DB_PATH, mode: apiOnly ? 'api' : 'app' });
        return;
      }
      if (url.pathname === '/api/data' && req.method === 'GET') {
        sendJson(res, 200, readData());
        return;
      }
      if (url.pathname === '/api/data' && req.method === 'PUT') {
        const payload = await readBody(req);
        writeData(payload);
        sendJson(res, 200, { ok: true, data: readData() });
        return;
      }
      if (url.pathname === '/api/backup' && req.method === 'GET') {
        const backup = { ...readData(), exportedAt: new Date().toISOString() };
        sendJson(res, 200, backup, {
          'Content-Disposition': `attachment; filename="sikaa_backup_${new Date().toISOString().slice(0, 10)}.json"`
        });
        return;
      }
      sendJson(res, 404, { error: 'Endpoint tidak ditemukan' });
      return;
    }

    if (apiOnly) {
      sendJson(res, 404, { error: 'Mode API saja' });
      return;
    }

    serveStatic(res, url.pathname);
  } catch (err) {
    console.error('[server]', err);
    if (!res.headersSent) sendJson(res, 500, { error: err.message || 'Kesalahan server' });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`SIKAA siap di http://${HOST}:${PORT}`);
  console.log(`Penyimpanan: ${store.type.toUpperCase()} -> ${DB_PATH}`);
  if (!apiOnly) console.log('Untuk menghentikan: Ctrl+C');
});

function shutdown() {
  store.close();
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
