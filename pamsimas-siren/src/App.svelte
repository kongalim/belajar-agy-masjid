<script>
  import { onMount } from 'svelte';

  const STORAGE_KEY = 'pamsimas-siren-config';

  const defaultConfig = {
    namaDesa: 'Desa',
    baseUrl: 'http://192.168.1.100',
    offPath: '/off',
    onPath: '/on',
    statusPath: '/status',
    token: ''
  };

  let config = $state({ ...defaultConfig });
  let showSettings = $state(false);
  let status = $state('unknown'); // unknown | on | off | loading | error
  let message = $state('Belum terhubung ke perangkat.');
  let busy = $state(false);
  let lastChecked = $state('');

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) config = { ...defaultConfig, ...JSON.parse(raw) };
    } catch {
      config = { ...defaultConfig };
    }
  }

  function saveConfig() {
    const normalized = {
      ...config,
      baseUrl: config.baseUrl.replace(/\/+$/, ''),
      offPath: ensureSlash(config.offPath),
      onPath: ensureSlash(config.onPath),
      statusPath: ensureSlash(config.statusPath)
    };
    config = normalized;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    showSettings = false;
    message = 'Pengaturan disimpan.';
    cekStatus();
  }

  function ensureSlash(value) {
    const v = (value || '').trim();
    if (!v) return '/';
    return v.startsWith('/') ? v : '/' + v;
  }

  function buildUrl(path) {
    const base = (config.baseUrl || '').trim().replace(/\/+$/, '');
    return base + ensureSlash(path);
  }

  async function callDevice(path, nextStatusOnSuccess) {
    if (!config.baseUrl.trim()) {
      message = 'Alamat perangkat belum diisi. Buka Pengaturan.';
      showSettings = true;
      return;
    }
    busy = true;
    status = 'loading';
    message = 'Mengirim perintah...';
    try {
      const url = new URL(buildUrl(path));
      if (config.token.trim()) url.searchParams.set('token', config.token.trim());
      const res = await fetch(url.toString(), {
        method: 'GET',
        headers: { 'Accept': 'text/plain, application/json, */*' }
      });
      const text = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 80)}`);
      status = nextStatusOnSuccess;
      message = nextStatusOnSuccess === 'off'
        ? 'Sirine berhasil dimatikan.'
        : nextStatusOnSuccess === 'on'
          ? 'Sirine berhasil dinyalakan.'
          : (text || 'Perintah berhasil dikirim.');
      lastChecked = formatTime(new Date());
    } catch (err) {
      status = 'error';
      message = `Gagal menghubungi perangkat: ${err.message}`;
    } finally {
      busy = false;
    }
  }

  async function matikanSirine() {
    await callDevice(config.offPath, 'off');
  }

  async function nyalakanSirine() {
    await callDevice(config.onPath, 'on');
  }

  async function cekStatus() {
    if (!config.baseUrl.trim()) {
      status = 'unknown';
      message = 'Isi alamat perangkat di Pengaturan untuk mulai.';
      return;
    }
    busy = true;
    const prev = status;
    status = 'loading';
    message = 'Mengecek status sirine...';
    try {
      const url = new URL(buildUrl(config.statusPath));
      if (config.token.trim()) url.searchParams.set('token', config.token.trim());
      const res = await fetch(url.toString(), { method: 'GET' });
      const text = (await res.text()).trim().toLowerCase();
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (text.includes('off') || text.includes('mati') || text === '0' || text.includes('false')) {
        status = 'off';
        message = 'Status: sirine mati.';
      } else if (text.includes('on') || text.includes('nyala') || text === '1' || text.includes('true')) {
        status = 'on';
        message = 'Status: sirine menyala.';
      } else {
        status = prev === 'off' || prev === 'on' ? prev : 'unknown';
        message = `Perangkat merespons: ${text || '(kosong)'}`;
      }
      lastChecked = formatTime(new Date());
    } catch (err) {
      status = 'error';
      message = `Tidak bisa cek status: ${err.message}`;
    } finally {
      busy = false;
    }
  }

  function formatTime(date) {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function resetConfig() {
    if (!confirm('Kembalikan pengaturan ke bawaan?')) return;
    config = { ...defaultConfig };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    message = 'Pengaturan dikembalikan ke bawaan.';
  }

  onMount(() => {
    loadConfig();
    cekStatus();
  });

  const statusLabel = $derived({
    unknown: 'Tidak diketahui',
    on: 'SIRINE MENYALA',
    off: 'Sirine mati',
    loading: 'Memproses...',
    error: 'Gagal terhubung'
  }[status]);

  const statusTone = $derived({
    unknown: 'tone-unknown',
    on: 'tone-on',
    off: 'tone-off',
    loading: 'tone-loading',
    error: 'tone-error'
  }[status]);
</script>

<div class="page">
  <header class="hero">
    <p class="eyebrow">PAMSIMAS {config.namaDesa}</p>
    <h1>Kontrol Sirine</h1>
    <p class="sub">Aplikasi Android untuk mematikan/menyalakan sirine PAMSIMAS desa.</p>
  </header>

  <main class="card">
    <div class="status-block {statusTone}">
      <div class="status-dot" aria-hidden="true"></div>
      <div>
        <p class="status-kicker">Status perangkat</p>
        <p class="status-label">{statusLabel}</p>
      </div>
    </div>

    <p class="message" role="status">{message}</p>
    {#if lastChecked}
      <p class="last">Pembaruan terakhir: {lastChecked}</p>
    {/if}

    <div class="actions">
      <button class="btn btn-off" onclick={matikanSirine} disabled={busy}>
        <span class="btn-icon">⏻</span>
        <span class="btn-text">
          <strong>MATIKAN SIRINE</strong>
          <small>Kirim perintah OFF ke perangkat</small>
        </span>
      </button>

      <button class="btn btn-on" onclick={nyalakanSirine} disabled={busy}>
        <span class="btn-icon">◉</span>
        <span class="btn-text">
          <strong>Nyalakan Sirine</strong>
          <small>Kirim perintah ON ke perangkat</small>
        </span>
      </button>
    </div>

    <div class="secondary">
      <button class="btn-ghost" onclick={cekStatus} disabled={busy}>Cek Status</button>
      <button class="btn-ghost" onclick={() => (showSettings = !showSettings)}>
        {showSettings ? 'Tutup Pengaturan' : 'Pengaturan'}
      </button>
    </div>
  </main>

  {#if showSettings}
    <section class="card settings">
      <h2>Pengaturan Perangkat</h2>
      <p class="settings-note">
        Isi alamat kontroler sirine (mis. ESP8266/relay) yang terhubung ke jaringan yang sama.
      </p>

      <label class="field">
        <span>Nama desa</span>
        <input bind:value={config.namaDesa} placeholder="Contoh: Sukamaju" />
      </label>

      <label class="field">
        <span>Alamat perangkat (Base URL)</span>
        <input bind:value={config.baseUrl} placeholder="http://192.168.1.100" inputmode="url" />
      </label>

      <div class="grid">
        <label class="field">
          <span>Path matikan (OFF)</span>
          <input bind:value={config.offPath} placeholder="/off" />
        </label>
        <label class="field">
          <span>Path nyalakan (ON)</span>
          <input bind:value={config.onPath} placeholder="/on" />
        </label>
      </div>

      <label class="field">
        <span>Path status</span>
        <input bind:value={config.statusPath} placeholder="/status" />
      </label>

      <label class="field">
        <span>Token (opsional)</span>
        <input bind:value={config.token} placeholder="Kosongkan jika tidak pakai token" />
      </label>

      <div class="settings-actions">
        <button class="btn-save" onclick={saveConfig}>Simpan Pengaturan</button>
        <button class="btn-reset" onclick={resetConfig}>Reset</button>
      </div>

      <div class="hint">
        <strong>Contoh endpoint:</strong>
        <code>{buildUrl(config.offPath || '/off')}</code>
      </div>
    </section>
  {/if}

  <footer class="footer">
    <p>Pastikan HP dan kontroler sirine berada di jaringan yang sama.</p>
  </footer>
</div>
