<script>
  import { onMount } from 'svelte';
  import { X, Save, Landmark, Tv, CreditCard, Music, Download, Upload, FileCode, FolderSync, CheckCircle2, Move, Image as ImageIcon, Shield, KeyRound, User, Eye, EyeOff, Database } from '@lucide/svelte';
  import { draggable } from '../draggable.js';
  import { STORAGE_KEYS, buildSnapshot } from '../storage.js';
  import { getDbInfo, checkLocalDb, pushDbSnapshot } from '../localDb.js';
  import { fileToLogoDataUrl } from '../imageUtils.js';
  import { buildRunningText } from '../runningText.js';

  let { 
    settings = {}, 
    runningTextPreview = '',
    transactions = [],
    prayerTimes = {},
    jumatSchedule = [],
    dailyOfficers = [],
    agenda = [],
    onSave = () => {}, 
    onClose = () => {} 
  } = $props();

  let mosqueName = $state(settings.mosqueName || '');
  let mosqueAddress = $state(settings.mosqueAddress || '');
  let runningTextManual = $state(settings.runningTextManual || settings.runningText || '');
  let bankAccounts = $state([...(settings.bankAccounts || [])]);
  let donationUrl = $state(settings.donationUrl || '');
  let donationLabel = $state(settings.donationLabel || 'Traktir Kopi Pengembang');
  let logoDataUrl = $state(settings.logoDataUrl || '');
  let logoError = $state('');
  let isLogoProcessing = $state(false);
  let adminPin = $state(settings.auth?.pin || '123456');
  let adminUsername = $state(settings.auth?.username || 'admin');
  let adminPassword = $state(settings.auth?.password || 'admin123');
  let showAdminPassword = $state(false);
  let dbInfo = $state(getDbInfo());

  onMount(() => {
    checkLocalDb().then((status) => (dbInfo = status));
  });

  const ledDefaults = {
    autoCompose: true,
    showPrayerSchedule: true,
    showCashSummary: true,
    showJumat: true,
    showDailyOfficers: true,
    showAgenda: true,
    showManual: true
  };
  let ledContent = $state({ ...ledDefaults, ...(settings.ledContent || {}) });
  let importSuccessMsg = $state('');

  let localPreview = $derived(
    buildRunningText({
      settings: { ...settings, mosqueName, runningTextManual, ledContent },
      transactions,
      prayerTimes,
      jumatSchedule,
      dailyOfficers,
      agenda
    })
  );

  async function handleLogoUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    logoError = '';
    isLogoProcessing = true;
    try {
      logoDataUrl = await fileToLogoDataUrl(file, 512, 0.9);
    } catch (err) {
      logoError = err.message || 'Logo gagal diproses.';
    } finally {
      isLogoProcessing = false;
      event.target.value = '';
    }
  }

  function addBankAccount() {
    bankAccounts = [
      ...bankAccounts,
      { bank: 'Bank Syariah Indonesia (BSI)', accountNumber: '', accountName: mosqueName }
    ];
  }

  function removeBank(index) {
    bankAccounts = bankAccounts.filter((_, i) => i !== index);
  }

  function handleSave() {
    const cleanPin = String(adminPin || '').replace(/\D/g, '').slice(0, 6);
    onSave({
      mosqueName,
      mosqueAddress,
      // Simpan manual sebagai runningText juga (kompatibilitas / fallback).
      runningText: runningTextManual,
      runningTextManual,
      ledContent: { ...ledContent },
      bankAccounts,
      donationUrl: donationUrl.trim(),
      donationLabel: donationLabel.trim() || 'Traktir Kopi Pengembang',
      logoDataUrl,
      auth: {
        pin: cleanPin.length === 6 ? cleanPin : (settings.auth?.pin || '123456'),
        username: adminUsername.trim() || (settings.auth?.username || 'admin'),
        password: adminPassword || (settings.auth?.password || 'admin123')
      }
    });
    onClose();
  }

  function exportFullBackupJSON() {
    const allData = {
      ...buildSnapshot(),
      exportedAt: new Date().toISOString()
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(allData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `masjid_data_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  function importJSONFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (importedData.settings) localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(importedData.settings));
        if (importedData.transactions) localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(importedData.transactions));
        if (importedData.assets) localStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(importedData.assets));
        if (importedData.officers) localStorage.setItem(STORAGE_KEYS.OFFICERS, JSON.stringify(importedData.officers));
        if (importedData.jumatSchedule) localStorage.setItem(STORAGE_KEYS.JUMAT_SCHEDULE, JSON.stringify(importedData.jumatSchedule));
        if (importedData.agenda) localStorage.setItem(STORAGE_KEYS.AGENDA, JSON.stringify(importedData.agenda));
        if (importedData.dailyOfficers) localStorage.setItem(STORAGE_KEYS.DAILY_OFFICERS, JSON.stringify(importedData.dailyOfficers));

        // Pastikan hasil import masuk ke database sebelum halaman dimuat ulang.
        await pushDbSnapshot();
        importSuccessMsg = 'Data berhasil diimport dari file JSON! Memuat ulang...';
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } catch (err) {
        alert('Format file JSON tidak valid! Pastikan menggunakan file backup resmi.');
      }
    };
    reader.readAsText(file);
  }
</script>

<div class="modal-overlay">
  <div class="modal-card" use:draggable>
    <div class="modal-header">
      <div class="title-with-icon">
        <Landmark size={20} class="text-emerald" />
        <h3>Pengaturan Masjid & File Data</h3>
        <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan untuk memindahkan"><Move size={12} /> Geser Pop-Up</span>
      </div>
      <button class="btn-close" onclick={onClose} aria-label="Tutup Modal"><X size={20} /></button>
    </div>

    <div class="modal-body">
      {#if importSuccessMsg}
        <div class="success-banner">
          <CheckCircle2 size={18} /> {importSuccessMsg}
        </div>
      {/if}

      <!-- Status penyimpanan -->
      <div class="form-section storage-status-box">
        <h4><Database size={16} /> Penyimpanan Data</h4>
        {#if dbInfo.enabled}
          <p class="section-desc">
            <strong>Database lokal aktif ({dbInfo.storage})</strong> — data disimpan otomatis di komputer ini:
            <code>{dbInfo.dbPath}</code>
          </p>
        {:else}
          <p class="section-desc">
            <strong>Mode localStorage</strong> — data tersimpan di browser perangkat ini.
            Untuk memakai database lokal, jalankan aplikasi lewat <code>npm start</code> (server SIKAA).
          </p>
        {/if}
      </div>

      <!-- File Manager / Backup & Restore -->
      <div class="form-section file-manager-box">
        <h4>📂 Cadangkan & Pulihkan Data (File JSON)</h4>
        <p class="section-desc">Selain database lokal, semua data masjid juga bisa disimpan ke file JSON dan diambil kembali kapan saja.</p>
        
        <div class="file-actions-row">
          <button class="btn btn-outline-emerald" onclick={exportFullBackupJSON}>
            <Download size={16} /> Export Ke File JSON (Simpan Ke Folder)
          </button>

          <label class="btn btn-gold file-input-btn">
            <Upload size={16} /> Import / Buka File JSON Dari Folder
            <input type="file" accept=".json" onchange={importJSONFile} style="display: none;" />
          </label>
        </div>

        <div class="folder-info-hint">
          <FileCode size={16} />
          <span>Lokasi File Bawaan Proyek: <strong>public/data/keuangan.json</strong>, <strong>public/data/settings.json</strong>, <strong>public/data/management.json</strong></span>
        </div>
      </div>

      <!-- General Info -->
      <div class="form-section">
        <h4>Identitas Masjid</h4>

        <div class="logo-editor">
          <div class="logo-thumb">
            {#if logoDataUrl}
              <img src={logoDataUrl} alt="Logo masjid" />
            {:else}
              <Landmark size={26} />
            {/if}
          </div>
          <div class="logo-editor-actions">
            <span class="logo-editor-label">Logo Masjid</span>
            <div class="logo-actions">
              <label class="btn-sm btn-outline btn-file">
                <ImageIcon size={14} /> {isLogoProcessing ? 'Memproses...' : 'Ganti Logo'}
                <input type="file" accept="image/*" onchange={handleLogoUpload} disabled={isLogoProcessing} />
              </label>
              {#if logoDataUrl}
                <button class="btn-sm btn-outline btn-file" onclick={() => (logoDataUrl = '')}>
                  <X size={14} /> Hapus Logo
                </button>
              {/if}
            </div>
            <p class="logo-editor-hint">PNG transparan disarankan. Gambar otomatis diperkecil agar ringan.</p>
            {#if logoError}
              <p class="logo-editor-error">{logoError}</p>
            {/if}
          </div>
        </div>

        <div class="form-group">
          <label>Nama Masjid</label>
          <input type="text" bind:value={mosqueName} placeholder="Masjid Agung Al-Falah" />
        </div>
        <div class="form-group">
          <label>Alamat Lengkap</label>
          <input type="text" bind:value={mosqueAddress} placeholder="Jl. Raya Merdeka..." />
        </div>
      </div>

      <!-- LED / Public Display Content -->
      <div class="form-section led-box">
        <div class="section-header led-header">
          <div>
            <h4>Konten LED / Teks Berjalan Layar Publik</h4>
            <p class="section-desc">Pilih info yang ditampilkan di TV/LED. Cocok untuk layar masjid (hanya info publik).</p>
          </div>
          <label class="toggle-row">
            <input type="checkbox" bind:checked={ledContent.autoCompose} />
            <span>Rangkai otomatis</span>
          </label>
        </div>

        <div class="led-options">
          <label class="check-item"><input type="checkbox" bind:checked={ledContent.showPrayerSchedule} disabled={!ledContent.autoCompose} /> <span>Jadwal sholat hari ini</span></label>
          <label class="check-item"><input type="checkbox" bind:checked={ledContent.showCashSummary} disabled={!ledContent.autoCompose} /> <span>Ringkasan kas masjid (saldo/pemasukan/pengeluaran)</span></label>
          <label class="check-item"><input type="checkbox" bind:checked={ledContent.showJumat} disabled={!ledContent.autoCompose} /> <span>Petugas Jumat (khotib, imam, muadzin)</span></label>
          <label class="check-item"><input type="checkbox" bind:checked={ledContent.showDailyOfficers} disabled={!ledContent.autoCompose} /> <span>Petugas imam & muadzin harian</span></label>
          <label class="check-item"><input type="checkbox" bind:checked={ledContent.showAgenda} disabled={!ledContent.autoCompose} /> <span>Agenda / pengajian rutin</span></label>
          <label class="check-item"><input type="checkbox" bind:checked={ledContent.showManual} disabled={!ledContent.autoCompose} /> <span>Sertakan pengumuman manual</span></label>
        </div>

        <div class="form-group">
          <label for="running-text-manual">Pengumuman manual (selalu bisa diisi)</label>
          <textarea id="running-text-manual" rows="2" bind:value={runningTextManual} placeholder="Contoh: Harap matikan HP saat sholat berjamaah..."></textarea>
        </div>

        <div class="led-preview">
          <span class="preview-label">Pratinjau teks berjalan (berubah sesuai pilihan di atas):</span>
          <div class="preview-box">{localPreview || runningTextPreview || '—'}</div>
        </div>
      </div>

      <!-- Bank Accounts for Infaq -->
      <div class="form-section">
        <div class="section-header">
          <h4>Rekening Infaq & Zakat Masjid</h4>
          <button class="btn-sm btn-outline" onclick={addBankAccount}>+ Tambah Rekening</button>
        </div>
        {#each bankAccounts as bank, i}
          <div class="bank-row">
            <input type="text" bind:value={bank.bank} placeholder="Nama Bank (cth: BSI)" />
            <input type="text" bind:value={bank.accountNumber} placeholder="No Rekening" />
            <input type="text" bind:value={bank.accountName} placeholder="Atas Nama" />
            <button class="btn-del" onclick={() => removeBank(i)}><X size={16} /></button>
          </div>
        {/each}
      </div>

      <!-- Security / PIN -->
      <div class="form-section security-box">
        <div class="security-head">
          <Shield size={18} />
          <div>
            <h4>Keamanan Login Admin</h4>
            <p class="section-desc">Ganti PIN/akun default agar hanya pengurus masjid yang bisa mengubah data.</p>
          </div>
        </div>

        <div class="form-group">
          <label for="admin-pin"><KeyRound size={13} /> PIN Admin (6 digit)</label>
          <input
            id="admin-pin"
            type="text"
            inputmode="numeric"
            maxlength="6"
            bind:value={adminPin}
            placeholder="123456"
          />
          <span class="field-hint">Dipakai untuk "Fast Login PIN". Gunakan 6 angka.</span>
        </div>

        <div class="security-grid">
          <div class="form-group">
            <label for="admin-username"><User size={13} /> Username Admin</label>
            <input id="admin-username" type="text" bind:value={adminUsername} placeholder="admin" />
          </div>
          <div class="form-group">
            <label for="admin-password">Password Admin</label>
            <div class="password-wrap">
              <input
                id="admin-password"
                type={showAdminPassword ? 'text' : 'password'}
                bind:value={adminPassword}
                placeholder="Password baru"
              />
              <button
                type="button"
                class="btn-eye"
                onclick={() => (showAdminPassword = !showAdminPassword)}
                aria-label={showAdminPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {#if showAdminPassword}
                  <EyeOff size={16} />
                {:else}
                  <Eye size={16} />
                {/if}
              </button>
            </div>
          </div>
        </div>
        <div class="folder-info-hint">
          <span>⚠️ Simpan PIN/password baru di tempat aman. Kredensial disimpan di perangkat ini (localStorage), bukan di server.</span>
        </div>
      </div>

      <!-- Developer Donation / "Traktir Kopi" -->
      <div class="form-section donation-box">
        <h4>☕ Dukungan Pengembang (Traktir Kopi)</h4>
        <p class="section-desc">
          Tombol dukungan ditampilkan permanen di bagian bawah menu samping agar pemakai aplikasi bisa
          memberi tip/donasi. URL default bisa diganti jika perlu.
        </p>
        <div class="form-group">
          <label for="donation-label">Label Tombol</label>
          <input id="donation-label" type="text" bind:value={donationLabel} placeholder="Traktir Kopi Pengembang" />
        </div>
        <div class="form-group">
          <label for="donation-url">URL Donasi (Sociabuzz / Saweria / Ko-fi)</label>
          <input
            id="donation-url"
            type="url"
            bind:value={donationUrl}
            placeholder="https://sociabuzz.com/nama-kamu/tribe"
          />
        </div>
        <div class="folder-info-hint">
          <span>
            Tempel link halaman dukungan kamu di atas (contoh: <strong>Sociabuzz</strong>, Saweria, atau Ko-fi).
            Jika dikosongkan, aplikasi akan memakai link dukungan default.
          </span>
        </div>
      </div>
    </div>

    <div class="modal-footer">
      <button class="btn btn-outline" onclick={onClose}>Batal</button>
      <button class="btn btn-emerald" onclick={handleSave}>
        <Save size={16} /> Simpan Perubahan
      </button>
    </div>
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.65);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 12px;
    overflow: hidden;
  }

  .modal-card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 16px;
    width: 640px;
    max-width: 100%;
    max-height: calc(100vh - 24px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-height: 0;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 20px;
    border-bottom: 1px solid var(--border-color);
    flex-shrink: 0;
    user-select: none;
    background: var(--card-bg);
  }

  .title-with-icon {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .title-with-icon h3 {
    margin: 0;
    font-size: 1.05rem;
    color: var(--text-heading);
    font-weight: 700;
  }

  .drag-badge {
    font-size: 0.68rem;
    padding: 2px 8px;
    border-radius: 20px;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 600;
  }

  .btn-close {
    background: transparent;
    border: none;
    color: var(--text-muted);
    cursor: pointer;
    padding: 4px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .btn-close:hover {
    background: var(--bg-hover);
    color: var(--text-heading);
  }

  .modal-body {
    padding: 18px 20px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
    flex: 1 1 auto;
    min-height: 0;
  }

  .success-banner {
    background: rgba(16, 185, 129, 0.15);
    border: 1px solid #10b981;
    color: #10b981;
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 0.85rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .storage-status-box {
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.12), rgba(59, 130, 246, 0.04));
    border: 1px solid rgba(59, 130, 246, 0.3);
    border-radius: 12px;
    padding: 14px 16px;
  }

  .storage-status-box h4 {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #60a5fa;
  }

  .storage-status-box code {
    word-break: break-all;
    font-size: 0.78rem;
  }

  .file-manager-box {
    background: linear-gradient(135deg, rgba(5, 150, 105, 0.12), rgba(4, 120, 87, 0.05));
    border: 1px solid rgba(5, 150, 105, 0.3);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .section-desc {
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .file-actions-row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 4px;
  }

  .btn-outline-emerald {
    background: transparent;
    border: 1px solid #059669;
    color: var(--emerald-accent);
  }

  .file-input-btn {
    display: inline-flex;
    cursor: pointer;
  }

  .folder-info-hint {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.75rem;
    color: var(--text-muted);
    background: var(--bg-hover);
    padding: 8px 12px;
    border-radius: 8px;
    margin-top: 6px;
  }

  .form-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .form-section h4 {
    margin: 0;
    font-size: 0.95rem;
    color: var(--text-heading);
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-group label {
    font-size: 0.8rem;
    color: var(--text-muted);
    font-weight: 600;
  }

  .form-group input, .form-group textarea {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 0.88rem;
  }

  .bank-row {
    display: grid;
    grid-template-columns: 1.2fr 1fr 1fr auto;
    gap: 8px;
    align-items: center;
  }

  .bank-row input {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 8px 10px;
    border-radius: 6px;
    font-size: 0.82rem;
  }

  .btn-del {
    background: transparent;
    border: none;
    color: #ef4444;
    cursor: pointer;
  }

  .modal-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding: 14px 20px;
    border-top: 1px solid var(--border-color);
    background: var(--bg-hover);
    flex-shrink: 0;
    position: sticky;
    bottom: 0;
    z-index: 10;
  }

  .btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 8px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    border: none;
  }

  .btn-outline { background: transparent; border: 1px solid var(--border-color); color: var(--text-heading); }
  .btn-emerald { background: #059669; color: white; }
  .btn-gold { background: #d97706; color: white; }
  .btn-sm { padding: 4px 10px; font-size: 0.78rem; }

  .logo-editor {
    display: flex;
    gap: 14px;
    align-items: center;
    padding: 12px;
    border: 1px dashed var(--border-color);
    border-radius: 10px;
    background: var(--bg-hover);
  }

  .logo-thumb {
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    border-radius: 12px;
    background: linear-gradient(135deg, #059669, #047857);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .logo-thumb img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #fff;
  }

  .logo-editor-actions {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .logo-editor-label {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .logo-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .btn-file {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
  }

  .btn-file input {
    display: none;
  }

  .logo-editor-hint {
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .logo-editor-error {
    font-size: 0.72rem;
    color: #ef4444;
    font-weight: 600;
  }

  .security-box {
    background: linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(239, 68, 68, 0.02));
    border: 1px solid rgba(239, 68, 68, 0.28);
    border-radius: 12px;
    padding: 16px;
  }

  .security-head {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    color: #f87171;
  }

  .security-head h4 {
    color: #f87171;
    margin-bottom: 2px;
  }

  .security-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .field-hint {
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .password-wrap {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .password-wrap input {
    flex: 1;
  }

  .btn-eye {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 8px;
    border: 1px solid var(--border-color);
    background: var(--bg-hover);
    color: var(--text-muted);
    cursor: pointer;
    flex-shrink: 0;
  }

  .btn-eye:hover {
    color: var(--text-heading);
  }

  .led-box {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.1), rgba(14, 165, 233, 0.03));
    border: 1px solid rgba(14, 165, 233, 0.28);
    border-radius: 12px;
    padding: 16px;
  }

  .led-header {
    align-items: flex-start;
    gap: 12px;
    flex-wrap: wrap;
  }

  .toggle-row {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--text-heading);
    white-space: nowrap;
  }

  .led-options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 14px;
  }

  .check-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-size: 0.8rem;
    color: var(--text-heading);
  }

  .check-item input {
    margin-top: 2px;
  }

  .check-item input:disabled + span {
    color: var(--text-muted);
  }

  .led-preview {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .preview-label {
    font-size: 0.74rem;
    color: var(--text-muted);
    font-weight: 600;
  }

  .preview-box {
    background: #0b1220;
    color: #86efac;
    border: 1px solid #1e293b;
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 0.76rem;
    line-height: 1.5;
    max-height: 96px;
    overflow: auto;
  }

  @media (max-width: 640px) {
    .led-options {
      grid-template-columns: 1fr;
    }
  }

  .donation-box {
    background: linear-gradient(135deg, rgba(217, 119, 6, 0.12), rgba(217, 119, 6, 0.04));
    border: 1px solid rgba(217, 119, 6, 0.35);
    border-radius: 12px;
    padding: 16px;
  }

  .donation-box h4 {
    color: #f59e0b;
  }

  @media (max-width: 640px) {
    .security-grid {
      grid-template-columns: 1fr;
    }
  }

  .folder-info-hint span {
    line-height: 1.4;
  }
</style>
