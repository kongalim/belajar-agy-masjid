<script>
  import { X, Save, Landmark, Tv, CreditCard, Music, Download, Upload, FileCode, FolderSync, CheckCircle2, Move } from '@lucide/svelte';
  import { draggable } from '../draggable.js';

  let { 
    settings = {}, 
    onSave = () => {}, 
    onClose = () => {} 
  } = $props();

  let mosqueName = $state(settings.mosqueName || '');
  let mosqueAddress = $state(settings.mosqueAddress || '');
  let runningText = $state(settings.runningText || '');
  let bankAccounts = $state([...(settings.bankAccounts || [])]);
  let importSuccessMsg = $state('');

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
    onSave({
      mosqueName,
      mosqueAddress,
      runningText,
      bankAccounts
    });
    onClose();
  }

  function exportFullBackupJSON() {
    const allData = {
      settings: JSON.parse(localStorage.getItem('sikaa_settings_v1') || '{}'),
      transactions: JSON.parse(localStorage.getItem('sikaa_transactions_v1') || '[]'),
      assets: JSON.parse(localStorage.getItem('sikaa_assets_v1') || '[]'),
      officers: JSON.parse(localStorage.getItem('sikaa_officers_v1') || '[]'),
      jumatSchedule: JSON.parse(localStorage.getItem('sikaa_jumat_schedule_v1') || '[]'),
      agenda: JSON.parse(localStorage.getItem('sikaa_agenda_v1') || '[]'),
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
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (importedData.settings) localStorage.setItem('sikaa_settings_v1', JSON.stringify(importedData.settings));
        if (importedData.transactions) localStorage.setItem('sikaa_transactions_v1', JSON.stringify(importedData.transactions));
        if (importedData.assets) localStorage.setItem('sikaa_assets_v1', JSON.stringify(importedData.assets));
        if (importedData.officers) localStorage.setItem('sikaa_officers_v1', JSON.stringify(importedData.officers));
        if (importedData.jumatSchedule) localStorage.setItem('sikaa_jumat_schedule_v1', JSON.stringify(importedData.jumatSchedule));
        if (importedData.agenda) localStorage.setItem('sikaa_agenda_v1', JSON.stringify(importedData.agenda));

        importSuccessMsg = 'Data berhasil diimport dari file JSON! Memuat ulang...';
        setTimeout(() => {
          window.location.reload();
        }, 1500);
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

      <!-- File Manager / Local Folder Backup & Restore -->
      <div class="form-section file-manager-box">
        <h4>📂 Simpan & Ambil Data File (Tanpa Database)</h4>
        <p class="section-desc">Semua data masjid (keuangan, audio, aset, pengurus) dapat disimpan dalam format file JSON ke folder komputer kamu dan diambil kembali kapan saja tanpa perlu database.</p>
        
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
        <div class="form-group">
          <label>Nama Masjid</label>
          <input type="text" bind:value={mosqueName} placeholder="Masjid Agung Al-Falah" />
        </div>
        <div class="form-group">
          <label>Alamat Lengkap</label>
          <input type="text" bind:value={mosqueAddress} placeholder="Jl. Raya Merdeka..." />
        </div>
      </div>

      <!-- TV Signage Running Text -->
      <div class="form-section">
        <h4>Teks Berjalan (Running Text TV Display)</h4>
        <div class="form-group">
          <label>Pengumuman / Himbauan Jamaah</label>
          <textarea rows="3" bind:value={runningText} placeholder="Selamat Datang..."></textarea>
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
</style>
