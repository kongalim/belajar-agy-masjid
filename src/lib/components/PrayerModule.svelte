<script>
  import { 
    Clock, 
    MapPin, 
    Music, 
    Play, 
    Pause, 
    Volume2, 
    Radio, 
    RotateCcw,
    Sun,
    Sunset,
    Moon,
    SunDim,
    SunMedium
  } from '@lucide/svelte';
  import { CITIES_INDONESIA, TARHIM_AUDIO_LIST } from '../types.js';
  import { tarhimPlayer } from '../audioManager.js';

  let { 
    settings = {}, 
    prayerTimes = {}, 
    nextPrayer = null, 
    onUpdateSettings = () => {} 
  } = $props();

  // Selected city & offsets local state
  let selectedCityName = $state(settings.cityName || CITIES_INDONESIA[0].name);
  let locationName = $state(settings.cityName || CITIES_INDONESIA[0].name);
  let latInput = $state(String(settings.lat ?? -6.2088));
  let lngInput = $state(String(settings.lng ?? 106.8456));
  let locationMsg = $state('');
  let isLocating = $state(false);
  let prayerOffsets = $state({ ...(settings.prayerOffsets || { subuh: 0, dzuhur: 2, ashar: 2, maghrib: 2, isya: 2 }) });
  
  // Audio state
  let audioState = $state(tarhimPlayer.getState());
  let selectedTrackId = $state(settings.audioSettings?.selectedTarhimId || TARHIM_AUDIO_LIST[0].id);
  let customAudioUrl = $state('');

  let currentTrack = $derived(
    TARHIM_AUDIO_LIST.find((t) => t.id === selectedTrackId) || TARHIM_AUDIO_LIST[0]
  );

  $effect(() => {
    const unsubscribe = tarhimPlayer.subscribe((evt, state) => {
      audioState = state;
    });
    return () => unsubscribe();
  });

  function handleCityChange(e) {
    const city = CITIES_INDONESIA.find((c) => c.name === e.target.value);
    if (city) {
      selectedCityName = city.name;
      locationName = city.name;
      latInput = String(city.lat);
      lngInput = String(city.lng);
      locationMsg = `Preset kota dipakai: ${city.name}`;
      onUpdateSettings({
        cityName: city.name,
        lat: city.lat,
        lng: city.lng
      });
    }
  }

  function applyManualLocation() {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      locationMsg = 'Koordinat tidak valid. Contoh lat: -6.2088, lng: 106.8456';
      return;
    }
    const name = locationName.trim() || settings.cityName || 'Lokasi Kustom';
    selectedCityName = name;
    locationMsg = `Lokasi disimpan: ${name} (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    onUpdateSettings({ cityName: name, lat, lng });
  }

  async function useMyLocation() {
    if (!navigator.geolocation) {
      locationMsg = 'Browser tidak mendukung GPS/geolocation.';
      return;
    }
    isLocating = true;
    locationMsg = 'Mengambil lokasi GPS...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        latInput = String(pos.coords.latitude.toFixed(6));
        lngInput = String(pos.coords.longitude.toFixed(6));
        isLocating = false;
        locationMsg = 'Lokasi GPS berhasil diambil. Klik "Simpan Lokasi" untuk menerapkan.';
      },
      (err) => {
        isLocating = false;
        locationMsg = 'Gagal mengambil lokasi GPS: ' + (err?.message || 'izin ditolak/tidak tersedia');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function searchLocation() {
    const q = locationName.trim();
    if (!q) {
      locationMsg = 'Isi nama desa/kecamatan/kota dulu untuk mencari.';
      return;
    }
    isLocating = true;
    locationMsg = `Mencari lokasi "${q}"...`;
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        locationMsg = `Lokasi "${q}" tidak ditemukan. Coba nama lebih spesifik (mis. "Kecamatan ... , Kabupaten ...").`;
      } else {
        const hit = data[0];
        latInput = String(parseFloat(hit.lat).toFixed(6));
        lngInput = String(parseFloat(hit.lon).toFixed(6));
        locationName = hit.display_name?.split(',').slice(0, 3).join(',').trim() || q;
        locationMsg = 'Lokasi ditemukan. Klik "Simpan Lokasi" untuk menerapkan.';
      }
    } catch (err) {
      locationMsg = 'Gagal mencari lokasi (perlu internet): ' + (err?.message || err);
    } finally {
      isLocating = false;
    }
  }

  function handleOffsetChange(key, delta) {
    prayerOffsets[key] = (prayerOffsets[key] || 0) + delta;
    onUpdateSettings({ prayerOffsets });
  }

  function resetOffsets() {
    prayerOffsets = { subuh: 0, terbit: 0, dhuha: 0, dzuhur: 0, ashar: 0, maghrib: 0, isya: 0 };
    onUpdateSettings({ prayerOffsets });
  }

  function togglePlayTrack(track) {
    const trackToPlay = track || currentTrack;
    tarhimPlayer.togglePlay(trackToPlay);
  }

  function selectTrack(track) {
    selectedTrackId = track.id;
    onUpdateSettings({
      audioSettings: {
        ...settings.audioSettings,
        selectedTarhimId: track.id
      }
    });
    tarhimPlayer.playTrack(track);
  }

  function handleVolumeChange(e) {
    const vol = parseFloat(e.target.value);
    tarhimPlayer.setVolume(vol);
  }

  function addCustomTrack() {
    if (!customAudioUrl.trim()) return;
    const newTrack = {
      id: `custom_${Date.now()}`,
      name: 'Audio Tarhim Custom (URL)',
      artist: 'Upload / Custom Stream',
      duration: 'Live',
      url: customAudioUrl.trim()
    };
    selectTrack(newTrack);
    customAudioUrl = '';
  }

  function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  const PRAYER_LIST = [
    { key: 'imsak', name: 'Imsak', icon: SunDim },
    { key: 'subuh', name: 'Subuh', icon: SunDim, isMain: true },
    { key: 'terbit', name: 'Syuruq / Terbit', icon: Sun },
    { key: 'dhuha', name: 'Dhuha', icon: SunMedium },
    { key: 'dzuhur', name: 'Dzuhur', icon: Sun, isMain: true },
    { key: 'ashar', name: 'Ashar', icon: SunMedium, isMain: true },
    { key: 'maghrib', name: 'Maghrib', icon: Sunset, isMain: true },
    { key: 'isya', name: 'Isya', icon: Moon, isMain: true }
  ];
</script>

<div class="prayer-container">
  <!-- Page Header -->
  <div class="page-header">
    <div>
      <h2 class="page-title">Jadwal Sholat & Audio Tarhim MP3</h2>
      <p class="page-desc">Pengaturan Koordinat Wilayah, Koreksi Menit Waktu Sholat & Pemutar Audio Tarhim</p>
    </div>

    <div class="location-badge">
      <MapPin size={16} class="text-emerald" />
      <span>{settings.cityName || selectedCityName}</span>
    </div>
  </div>

  <!-- Hero Next Prayer Countdown -->
  {#if nextPrayer}
    <div class="card hero-prayer-card">
      <div class="hero-left">
        <span class="next-tag">WAKTU SHOLAT BERIKUTNYA</span>
        <h2 class="next-name">{nextPrayer.next.name} ({nextPrayer.next.time} WIB)</h2>
        <p class="next-sub">Persiapkan diri menuju adhan & iqamah</p>
      </div>

      <div class="hero-center">
        <span class="timer-label">HITUNG MUNDUR</span>
        <div class="big-countdown">{nextPrayer.countdownFormatted}</div>
      </div>

      <div class="hero-right">
        <button 
          class="btn-hero-tarhim {audioState.isPlaying ? 'playing' : ''}" 
          onclick={() => togglePlayTrack()}
        >
          {#if audioState.isPlaying}
            <Pause size={18} /> Jeda Audio Tarhim
          {:else}
            <Play size={18} /> Putar Tarhim MP3
          {/if}
        </button>
      </div>
    </div>
  {/if}

  <!-- Location / Coordinates -->
  <div class="card location-card">
    <div class="card-header">
      <div class="title-with-icon">
        <MapPin size={18} class="text-emerald" />
        <h3>Lokasi Masjid (Sampai Desa / Kecamatan)</h3>
      </div>
      <span class="sub-text">Jadwal sholat dihitung dari koordinat. Anda bisa pakai preset kota, cari nama desa/kecamatan, atau pakai GPS.</span>
    </div>

    <div class="location-grid">
      <div class="form-group loc-wide">
        <label for="loc-name">Nama Lokasi (Desa / Kecamatan / Kota)</label>
        <input id="loc-name" type="text" bind:value={locationName} placeholder="Contoh: Kec. Cibiru, Bandung / Desa Sukamaju..." />
      </div>

      <div class="form-group">
        <label for="loc-lat">Latitude</label>
        <input id="loc-lat" type="text" bind:value={latInput} placeholder="-6.2088" />
      </div>

      <div class="form-group">
        <label for="loc-lng">Longitude</label>
        <input id="loc-lng" type="text" bind:value={lngInput} placeholder="106.8456" />
      </div>
    </div>

    <div class="location-actions">
      <button class="btn btn-emerald" onclick={applyManualLocation}>Simpan Lokasi</button>
      <button class="btn btn-outline" onclick={searchLocation} disabled={isLocating}>{isLocating ? 'Mencari...' : 'Cari Lokasi (Internet)'}</button>
      <button class="btn btn-outline" onclick={useMyLocation} disabled={isLocating}>Pakai Lokasi GPS</button>
      <div class="preset-wrap">
        <span class="preset-label">Preset kota:</span>
        <select value={selectedCityName} onchange={handleCityChange}>
          {#each CITIES_INDONESIA as city}
            <option value={city.name}>{city.name}</option>
          {/each}
        </select>
      </div>
    </div>

    {#if locationMsg}
      <p class="location-msg">{locationMsg}</p>
    {/if}
    <p class="location-hint">Tips: ketik nama kecamatan/desa lalu klik <strong>Cari Lokasi</strong>, atau klik <strong>Pakai Lokasi GPS</strong> saat berada di masjid. Setelah koordinat terisi, klik <strong>Simpan Lokasi</strong>.</p>
  </div>

  <!-- Main Grid: Schedule Editor & Audio Player -->
  <div class="content-grid">
    <!-- Left Column: Prayer Schedule Cards & Offset Adjusters -->
    <div class="card schedule-card">
      <div class="card-header">
        <div class="title-with-icon">
          <Clock size={18} class="text-emerald" />
          <h3>Jadwal Sholat Hari Ini & Koreksi Menit</h3>
        </div>
        <button class="btn-subtle" onclick={resetOffsets}>
          <RotateCcw size={13} /> Reset Koreksi (0 m)
        </button>
      </div>

      <div class="prayer-table">
        {#each PRAYER_LIST as item}
          {@const timeVal = prayerTimes[item.key] || '00:00'}
          {@const offsetVal = prayerOffsets[item.key] || 0}
          {@const isNext = nextPrayer?.next?.key === item.key}

          <div class="prayer-row {isNext ? 'row-highlight' : ''}">
            <div class="p-info">
              <span class="p-title">{item.name}</span>
              {#if item.isMain}
                <span class="main-badge">Fardhu</span>
              {/if}
            </div>

            <div class="p-time-box">
              <span class="time-display">{timeVal}</span>
              {#if offsetVal !== 0}
                <span class="offset-tag">{offsetVal > 0 ? `+${offsetVal}` : offsetVal} m</span>
              {/if}
            </div>

            {#if item.isMain}
              <div class="offset-controls">
                <button class="btn-off" onclick={() => handleOffsetChange(item.key, -1)}>-</button>
                <span class="off-val">{offsetVal} m</span>
                <button class="btn-off" onclick={() => handleOffsetChange(item.key, 1)}>+</button>
              </div>
            {/if}
          </div>
        {/each}
      </div>
    </div>

    <!-- Right Column: MP3 Tarhim & Audio Player System -->
    <div class="card audio-card">
      <div class="card-header">
        <div class="title-with-icon">
          <Music size={18} class="text-gold" />
          <h3>Pemutar MP3 Tarhim Sebelum Adhan</h3>
        </div>
        <span class="live-pill">{audioState.isPlaying ? 'Playing' : 'Ready'}</span>
      </div>

      <!-- Player Controls Widget -->
      <div class="player-widget">
        <div class="track-info">
          <span class="now-label">TRACK AKTIF</span>
          <h4 class="track-title">{currentTrack.name}</h4>
          <span class="track-artist">{currentTrack.artist}</span>
        </div>

        <!-- Main Audio Controls -->
        <div class="audio-controls">
          <button 
            class="btn-play-lg {audioState.isPlaying ? 'is-playing' : ''}" 
            onclick={() => togglePlayTrack()}
          >
            {#if audioState.isPlaying}
              <Pause size={24} />
            {:else}
              <Play size={24} />
            {/if}
          </button>

          <div class="seek-container">
            <span class="time-text">{formatTime(audioState.currentTime)}</span>
            <input 
              type="range" 
              min="0" 
              max={audioState.duration || 100} 
              value={audioState.currentTime || 0}
              oninput={(e) => tarhimPlayer.seek(parseFloat(e.target.value))}
            />
            <span class="time-text">{formatTime(audioState.duration)}</span>
          </div>

          <div class="volume-container">
            <Volume2 size={16} />
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05" 
              value={audioState.volume} 
              oninput={handleVolumeChange}
            />
          </div>
        </div>
      </div>

      <!-- Audio Track Playlist Selector -->
      <div class="playlist-section">
        <h4 class="section-title">Pilih Koleksi Audio Tarhim & Murottal</h4>
        <div class="playlist-items">
          {#each TARHIM_AUDIO_LIST as track}
            <button 
              class="playlist-item {selectedTrackId === track.id ? 'active-track' : ''}" 
              onclick={() => selectTrack(track)}
            >
              <div class="track-left">
                {#if selectedTrackId === track.id && audioState.isPlaying}
                  <Radio size={16} class="text-gold animate-pulse" />
                {:else}
                  <Music size={16} />
                {/if}
                <div class="track-meta">
                  <span class="t-name">{track.name}</span>
                  <span class="t-artist">{track.artist}</span>
                </div>
              </div>
              <span class="t-dur">{track.duration}</span>
            </button>
          {/each}
        </div>
      </div>

      <!-- Custom Audio URL Input -->
      <div class="custom-url-box">
        <span class="sub-label">Tambah Stream / Link Audio MP3 Custom:</span>
        <div class="input-group">
          <input 
            type="text" 
            placeholder="https://domain.com/audio-tarhim.mp3" 
            bind:value={customAudioUrl}
          />
          <button class="btn btn-emerald" onclick={addCustomTrack}>Putar URL</button>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .prayer-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    box-sizing: border-box;
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .page-title {
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--text-heading);
    margin: 0;
  }

  .page-desc {
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .location-badge {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    padding: 8px 12px;
    border-radius: 8px;
    color: var(--text-heading);
    font-weight: 600;
    font-size: 0.85rem;
  }

  .location-card { padding: 16px 18px; }
  .sub-text { font-size: 0.75rem; color: var(--text-muted); }
  .location-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.5fr) minmax(0, 0.5fr);
    gap: 12px;
    margin-top: 10px;
  }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group label { font-size: 0.78rem; color: var(--text-muted); font-weight: 600; }
  .form-group input, .preset-wrap select {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 9px 12px;
    border-radius: 8px;
    font-size: 0.85rem;
  }
  .location-actions {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
    margin-top: 12px;
  }
  .btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 14px; border-radius: 8px; font-size: 0.82rem; font-weight: 700; cursor: pointer; border: none; }
  .btn-emerald { background: #059669; color: #fff; }
  .btn-outline { background: transparent; border: 1px solid var(--border-color); color: var(--text-heading); }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .preset-wrap { display: flex; align-items: center; gap: 8px; margin-left: auto; }
  .preset-label { font-size: 0.78rem; color: var(--text-muted); font-weight: 600; }
  .location-msg { margin: 10px 0 0; font-size: 0.8rem; color: var(--emerald-accent); font-weight: 600; }
  .location-hint { margin: 8px 0 0; font-size: 0.74rem; color: var(--text-muted); line-height: 1.45; }
  @media (max-width: 768px) {
    .location-grid { grid-template-columns: 1fr; }
    .preset-wrap { margin-left: 0; width: 100%; flex-wrap: wrap; }
  }

  .hero-prayer-card {
    background: linear-gradient(135deg, #044e3a, #065f46);
    color: white;
    padding: 18px 24px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    border: none;
    box-shadow: 0 8px 20px rgba(4, 78, 58, 0.25);
  }

  .next-tag {
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: rgba(255, 255, 255, 0.8);
  }

  .next-name {
    margin: 2px 0;
    font-size: 1.25rem;
    font-weight: 700;
  }

  .next-sub {
    font-size: 0.78rem;
    color: rgba(255, 255, 255, 0.8);
  }

  .hero-center {
    text-align: center;
  }

  .timer-label {
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #f59e0b;
  }

  .big-countdown {
    font-family: var(--font-mono);
    font-size: clamp(1.6rem, 3vw, 2.2rem);
    font-weight: 800;
    color: #ffffff;
    letter-spacing: 0.05em;
  }

  .btn-hero-tarhim {
    background: #f59e0b;
    color: #111827;
    border: none;
    padding: 8px 16px;
    border-radius: 8px;
    font-weight: 700;
    font-size: 0.85rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s ease;
  }

  .btn-hero-tarhim.playing {
    background: #ef4444;
    color: white;
  }

  .content-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    gap: 16px;
    width: 100%;
  }

  .card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .title-with-icon {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .title-with-icon h3 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .btn-subtle {
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 0.75rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .prayer-table {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .prayer-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    background: var(--bg-hover);
    border-radius: 8px;
    border: 1px solid var(--border-color);
    flex-wrap: wrap;
    gap: 6px;
  }

  .row-highlight {
    background: linear-gradient(135deg, rgba(5, 150, 105, 0.15), rgba(4, 120, 87, 0.1));
    border-color: var(--emerald-accent);
  }

  .p-info {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .p-title {
    font-weight: 700;
    font-size: 0.88rem;
    color: var(--text-heading);
  }

  .main-badge {
    font-size: 0.65rem;
    background: rgba(5, 150, 105, 0.2);
    color: var(--emerald-accent);
    padding: 1px 5px;
    border-radius: 4px;
    font-weight: 700;
  }

  .p-time-box {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .time-display {
    font-family: var(--font-mono);
    font-size: 1rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .offset-tag {
    font-size: 0.7rem;
    color: #f59e0b;
    font-weight: 700;
  }

  .offset-controls {
    display: flex;
    align-items: center;
    gap: 4px;
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    padding: 2px 4px;
    border-radius: 6px;
  }

  .btn-off {
    background: var(--bg-hover);
    border: none;
    width: 22px;
    height: 22px;
    border-radius: 4px;
    color: var(--text-heading);
    font-weight: 700;
    cursor: pointer;
  }

  .off-val {
    font-size: 0.72rem;
    color: var(--text-muted);
    min-width: 20px;
    text-align: center;
  }

  .player-widget {
    background: linear-gradient(135deg, rgba(217, 119, 6, 0.12), rgba(245, 158, 11, 0.05));
    border: 1px solid rgba(217, 119, 6, 0.25);
    border-radius: 10px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .now-label {
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #d97706;
  }

  .track-title {
    margin: 2px 0 0 0;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .track-artist {
    font-size: 0.78rem;
    color: var(--text-muted);
  }

  .audio-controls {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .btn-play-lg {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #d97706;
    color: white;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(217, 119, 6, 0.35);
  }

  .btn-play-lg.is-playing { background: #ef4444; }

  .seek-container {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: 1 1 180px;
  }

  .seek-container input[type='range'] {
    flex-grow: 1;
    accent-color: #d97706;
  }

  .time-text {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .volume-container {
    display: flex;
    align-items: center;
    gap: 4px;
    color: var(--text-muted);
  }

  .volume-container input[type='range'] {
    width: 50px;
    accent-color: #d97706;
  }

  .playlist-items {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .playlist-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    cursor: pointer;
    text-align: left;
    color: var(--text-heading);
    transition: all 0.2s ease;
  }

  .playlist-item.active-track {
    border-color: #d97706;
    background: rgba(217, 119, 6, 0.1);
  }

  .track-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .track-meta {
    display: flex;
    flex-direction: column;
  }

  .t-name {
    font-size: 0.82rem;
    font-weight: 700;
  }

  .t-artist {
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .t-dur {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .custom-url-box {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 8px;
    border-top: 1px solid var(--border-color);
  }

  .sub-label {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-weight: 600;
  }

  .input-group {
    display: flex;
    gap: 6px;
  }

  .input-group input {
    flex-grow: 1;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 6px 10px;
    border-radius: 6px;
    font-size: 0.8rem;
  }

  .btn-emerald {
    background: #059669;
    color: white;
    border: none;
    padding: 6px 10px;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
    font-size: 0.8rem;
  }

  @media (max-width: 1100px) {
    .content-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
