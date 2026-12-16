<script>
  import { Landmark, Upload, X, CheckCircle2, MapPin, Image as ImageIcon } from '@lucide/svelte';
  import { CITIES_INDONESIA } from '../types.js';
  import { fileToLogoDataUrl } from '../imageUtils.js';

  let { onSave = () => {} } = $props();

  let mosqueName = $state('');
  let mosqueAddress = $state('');
  let selectedCity = $state(CITIES_INDONESIA[0].name);
  let logoDataUrl = $state('');
  let errorMessage = $state('');
  let isProcessing = $state(false);

  async function handleLogoUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    errorMessage = '';
    isProcessing = true;
    try {
      logoDataUrl = await fileToLogoDataUrl(file, 512, 0.9);
    } catch (err) {
      errorMessage = err.message || 'Logo gagal diproses.';
    } finally {
      isProcessing = false;
      event.target.value = '';
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!mosqueName.trim()) {
      errorMessage = 'Nama masjid wajib diisi.';
      return;
    }

    const city = CITIES_INDONESIA.find((c) => c.name === selectedCity) || CITIES_INDONESIA[0];
    onSave({
      mosqueName: mosqueName.trim(),
      mosqueAddress: mosqueAddress.trim(),
      cityName: city.name,
      lat: city.lat,
      lng: city.lng,
      logoDataUrl
    });
  }
</script>

<div class="wizard-overlay">
  <form class="wizard-card" onsubmit={handleSubmit}>
    <div class="wizard-head">
      <div class="head-icon">
        <Landmark size={26} />
      </div>
      <div>
        <h2>Selamat Datang di SIKAA</h2>
        <p>Atur identitas masjid Anda dulu — semua tampilan (navbar, TV, laporan) otomatis mengikuti.</p>
      </div>
    </div>

    {#if errorMessage}
      <div class="wizard-error">{errorMessage}</div>
    {/if}

    <div class="logo-picker">
      <div class="logo-preview">
        {#if logoDataUrl}
          <img src={logoDataUrl} alt="Pratinjau logo masjid" />
        {:else}
          <Landmark size={30} />
        {/if}
      </div>
      <div class="logo-actions">
        <span class="logo-label">Logo Masjid (opsional)</span>
        <p class="logo-hint">PNG transparan paling bagus. Gambar otomatis diperkecil.</p>
        <div class="logo-buttons">
          <label class="btn-upload">
            <Upload size={15} /> {isProcessing ? 'Memproses...' : 'Pilih Logo'}
            <input type="file" accept="image/*" onchange={handleLogoUpload} disabled={isProcessing} />
          </label>
          {#if logoDataUrl}
            <button type="button" class="btn-remove" onclick={() => (logoDataUrl = '')}>
              <X size={14} /> Hapus
            </button>
          {/if}
        </div>
      </div>
    </div>

    <div class="wizard-field">
      <label for="setup-name">Nama Masjid *</label>
      <input id="setup-name" type="text" bind:value={mosqueName} placeholder="cth: Masjid Al-Ikhlas" required />
    </div>

    <div class="wizard-field">
      <label for="setup-address">Alamat</label>
      <input id="setup-address" type="text" bind:value={mosqueAddress} placeholder="cth: Jl. Melati No. 5, Bandung" />
    </div>

    <div class="wizard-field">
      <label for="setup-city"><MapPin size={13} /> Kota (untuk jadwal sholat)</label>
      <select id="setup-city" bind:value={selectedCity}>
        {#each CITIES_INDONESIA as city}
          <option value={city.name}>{city.name}</option>
        {/each}
      </select>
    </div>

    <div class="wizard-note">
      <ImageIcon size={15} />
      <span>Logo & nama disimpan di perangkat ini (localStorage), jadi tidak perlu server.</span>
    </div>

    <button type="submit" class="btn-primary" disabled={isProcessing}>
      <CheckCircle2 size={17} /> Simpan & Mulai Pakai
    </button>
  </form>
</div>

<style>
  .wizard-overlay {
    position: fixed;
    inset: 0;
    background: rgba(2, 6, 23, 0.75);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    padding: 16px;
  }

  .wizard-card {
    width: 520px;
    max-width: 100%;
    max-height: calc(100vh - 32px);
    overflow-y: auto;
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 18px;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.45);
  }

  .wizard-head {
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }

  .head-icon {
    width: 48px;
    height: 48px;
    flex-shrink: 0;
    border-radius: 12px;
    background: linear-gradient(135deg, #059669, #047857);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .wizard-head h2 {
    margin: 0 0 4px;
    font-size: 1.2rem;
    color: var(--text-heading);
  }

  .wizard-head p {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.45;
    color: var(--text-muted);
  }

  .wizard-error {
    background: rgba(239, 68, 68, 0.12);
    border: 1px solid #ef4444;
    color: #ef4444;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 0.8rem;
    font-weight: 600;
  }

  .logo-picker {
    display: flex;
    gap: 16px;
    align-items: center;
    padding: 14px;
    border: 1px dashed var(--border-color);
    border-radius: 12px;
    background: var(--bg-hover);
  }

  .logo-preview {
    width: 72px;
    height: 72px;
    flex-shrink: 0;
    border-radius: 14px;
    background: linear-gradient(135deg, #059669, #047857);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .logo-preview img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #fff;
  }

  .logo-label {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .logo-hint {
    margin: 2px 0 8px;
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .logo-buttons {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .btn-upload,
  .btn-remove {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
  }

  .btn-upload {
    background: #059669;
    color: #fff;
  }

  .btn-upload input {
    display: none;
  }

  .btn-remove {
    background: transparent;
    border: 1px solid var(--border-color);
    color: var(--text-muted);
  }

  .wizard-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .wizard-field label {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-muted);
  }

  .wizard-field input,
  .wizard-field select {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 0.88rem;
    font-family: inherit;
  }

  .wizard-note {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .btn-primary {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px;
    border: none;
    border-radius: 10px;
    background: #059669;
    color: #fff;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-primary:hover {
    background: #047857;
  }
</style>
