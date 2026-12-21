/**
 * Jembatan antara localStorage (UI) dan database lokal di server.
 *
 * Prinsipnya:
 * - localStorage tetap dipakai UI secara sinkron (tidak ada perubahan besar di komponen).
 * - Setiap perubahan disalin (debounced) ke server/SQLite lewat PUT /api/data.
 * - Saat aplikasi dibuka, data di server yang jadi sumber kebenaran dan ditarik ke localStorage.
 * - Jika server tidak tersedia (misal build statis dibuka langsung), mode otomatis fallback
 *   ke localStorage saja.
 */

let snapshotProvider = null;
let applyProvider = null;
let enabled = false;
let info = { enabled: false, storage: 'localStorage' };
let timer = null;
let inFlight = false;
let pending = false;

export function registerStorageBridge({ buildSnapshot, applySnapshot }) {
  snapshotProvider = buildSnapshot;
  applyProvider = applySnapshot;
}

export function getDbInfo() {
  return { ...info };
}

async function request(url, options = {}, timeoutMs = 2500) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function checkLocalDb() {
  try {
    const health = await request('/api/health', {}, 1500);
    if (!health?.ok) throw new Error('Health check gagal');
    enabled = true;
    info = {
      enabled: true,
      storage: health.storage === 'sqlite' ? 'SQLite' : 'JSON file',
      dbPath: health.dbPath,
      mode: health.mode
    };
  } catch {
    enabled = false;
    info = { enabled: false, storage: 'localStorage' };
  }
  return getDbInfo();
}

/**
 * Dipanggil sekali saat aplikasi dimuat.
 * - Jika database sudah punya data -> tarik ke localStorage (database menang).
 * - Jika masih kosong -> isi database dari localStorage instalasi lama (migrasi).
 */
export async function bootstrapLocalDb() {
  const status = await checkLocalDb();
  if (!status.enabled || !applyProvider || !snapshotProvider) return status;

  try {
    const remote = await request('/api/data');
    const hasRemote = remote && Object.values(remote).some((value) => value !== null && value !== undefined);

    if (hasRemote) {
      applyProvider(remote);
      return { ...status, applied: true };
    }

    await request('/api/data', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshotProvider())
    });
    return { ...status, seeded: true };
  } catch (err) {
    console.error('Gagal menyinkronkan database lokal:', err);
    return { ...status, error: err.message };
  }
}

/** Kirim seluruh snapshot localStorage ke database sekarang juga. */
export async function pushDbSnapshot() {
  if (!enabled || !snapshotProvider) return false;
  try {
    await request('/api/data', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshotProvider())
    });
    return true;
  } catch (err) {
    console.error('Gagal menyimpan ke database lokal:', err);
    return false;
  }
}

/** Dipanggil storage.js setelah localStorage ditulis (debounced). */
export function scheduleDbSync() {
  if (!enabled || !snapshotProvider) return;

  clearTimeout(timer);
  timer = setTimeout(async () => {
    if (inFlight) {
      pending = true;
      return;
    }
    inFlight = true;
    await pushDbSnapshot();
    inFlight = false;
    if (pending) {
      pending = false;
      scheduleDbSync();
    }
  }, 400);
}
