<script>
  import { Clock, Volume2, X, Music, Landmark, Sun, Sunset, Moon, SunDim, SunMedium, Maximize, Minimize2 } from '@lucide/svelte';
  import { tarhimPlayer } from '../audioManager.js';

  let { 
    settings = {}, 
    prayerTimes = {}, 
    nextPrayer = null, 
    currentTimeStr = '',
    runningText = '',
    isKioskMode = false,
    onClose = () => {} 
  } = $props();

  let audioState = $state(tarhimPlayer.getState());
  let rootEl = $state(null);
  let isFullscreen = $state(false);

  $effect(() => {
    const unsub = tarhimPlayer.subscribe((e, s) => (audioState = s));
    return () => unsub();
  });

  async function enterFullscreen() {
    const el = rootEl ?? document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      try {
        await el.requestFullscreen();
      } catch {
        // Browser bisa menolak (mis. tanpa gesture); tampilan TV tetap jalan.
      }
    }
  }

  async function exitFullscreen() {
    if (document.fullscreenElement && document.exitFullscreen) {
      try {
        await document.exitFullscreen();
      } catch {
        // abaikan
      }
    }
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) await exitFullscreen();
    else await enterFullscreen();
  }

  function handleClose() {
    exitFullscreen();
    onClose();
  }

  $effect(() => {
    const onFsChange = () => {
      isFullscreen = !!document.fullscreenElement;
    };
    document.addEventListener('fullscreenchange', onFsChange);
    // Masuk fullscreen otomatis saat mode TV dibuka.
    enterFullscreen();
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      // Pastikan keluar fullscreen saat komponen dilepas.
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  });

  const PRAYERS = [
    { key: 'subuh', name: 'SUBUH', icon: SunDim },
    { key: 'terbit', name: 'SYURUQ', icon: Sun },
    { key: 'dzuhur', name: 'DZUHUR', icon: Sun },
    { key: 'ashar', name: 'ASHAR', icon: SunMedium },
    { key: 'maghrib', name: 'MAGHRIB', icon: Sunset },
    { key: 'isya', name: 'ISYA', icon: Moon }
  ];

  let formattedDateLong = $derived(
    new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  );

  let marqueeText = $derived(
    runningText || settings.runningText || 'Selamat Datang di Masjid • Harap Menjaga Kebersihan & Kekhusyukan Beribadah'
  );

  // Pecah teks jadi segmen agar warna bisa selang-seling per informasi.
  // Pemisah utama antar-segmen adalah "   •   " (3 spasi), bukan bullet di dalam segmen.
  let marqueeSegments = $derived(
    marqueeText
      .split(/\s{2,}•\s{2,}/)
      .map((s) => s.trim())
      .filter(Boolean)
  );
</script>

<div class="tv-modal-fullscreen" bind:this={rootEl}>
  <!-- Top Bar -->
  <div class="tv-header">
    <div class="tv-brand">
      <div class="tv-logo">
        {#if settings.logoDataUrl}
          <img src={settings.logoDataUrl} alt="Logo masjid" class="tv-logo-img" />
        {:else}
          <Landmark size={28} />
        {/if}
      </div>
      <div class="tv-title-group">
        <h1 class="tv-mosque-name">{settings.mosqueName || 'Masjid Agung Al-Falah'}</h1>
        <p class="tv-mosque-addr">{settings.mosqueAddress || 'Jakarta Central'}</p>
      </div>
    </div>

    <div class="tv-clock-group">
      <div class="tv-live-time">{currentTimeStr}</div>
      <div class="tv-live-date">{formattedDateLong}</div>
    </div>

    {#if !isKioskMode}
      <div class="tv-actions">
        <button class="btn-close-tv" onclick={toggleFullscreen} title={isFullscreen ? 'Keluar Fullscreen' : 'Perbesar ke Fullscreen'}>
          {#if isFullscreen}
            <Minimize2 size={24} />
          {:else}
            <Maximize size={24} />
          {/if}
        </button>
        <button class="btn-close-tv" onclick={handleClose} title="Tutup Mode TV">
          <X size={24} />
        </button>
      </div>
    {/if}
  </div>

  <!-- Center Content: Countdown Hero & Prayer Grid -->
  <div class="tv-body">
    <!-- Next Prayer Countdown Hero -->
    {#if nextPrayer}
      <div class="tv-hero-banner">
        <div class="hero-left">
          <span class="hero-tag">MENUJУ WAKTU SHOLAT</span>
          <h2 class="hero-prayer-name">{nextPrayer.next.name} ({nextPrayer.next.time} WIB)</h2>
        </div>

        <div class="hero-right">
          <span class="countdown-tag">HITUNG MUNDUR ADHAN</span>
          <div class="hero-timer">{nextPrayer.countdownFormatted}</div>
        </div>
      </div>
    {/if}

    <!-- Audio Tarhim Live Banner -->
    {#if audioState.isPlaying}
      <div class="tv-tarhim-playing-bar">
        <Music size={22} class="animate-bounce text-gold" />
        <span>Sedang Memutar Audio Tarhim / Sholawat Sebelum Adhan...</span>
      </div>
    {/if}

    <!-- Prayer Cards Grid -->
    <div class="tv-prayer-grid">
      {#each PRAYERS as p}
        {@const time = prayerTimes[p.key] || '00:00'}
        {@const isNext = nextPrayer?.next?.key === p.key}
        <div class="tv-prayer-card {isNext ? 'card-active' : ''}">
          <span class="tv-p-name">{p.name}</span>
          <div class="tv-p-time">{time}</div>
          {#if isNext}
            <span class="active-badge">SEKARANG / BERIKUTNYA</span>
          {/if}
        </div>
      {/each}
    </div>
  </div>

  <!-- Bottom Marquee Running Text -->
  <div class="tv-running-bar">
    <div class="running-tag">INFORMASI MASJID</div>
    <div class="marquee">
      <span class="marquee-track">
        {#each marqueeSegments as seg, i}
          <span class={i % 2 === 0 ? 'seg-a' : 'seg-b'}>{seg}</span>{#if i < marqueeSegments.length - 1}<span class="seg-sep">   •   </span>{/if}
        {/each}
      </span>
    </div>
  </div>
</div>

<style>
  .tv-modal-fullscreen {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: #022c22;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 24px 32px;
    font-family: var(--font-sans);
  }

  .tv-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2px solid rgba(16, 185, 129, 0.2);
    padding-bottom: 16px;
  }

  .tv-brand {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .tv-logo {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: linear-gradient(135deg, #059669, #047857);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 16px rgba(5, 150, 105, 0.4);
    overflow: hidden;
  }

  .tv-logo-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #fff;
  }

  .tv-mosque-name {
    margin: 0;
    font-size: 1.8rem;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.01em;
  }

  .tv-mosque-addr {
    margin: 2px 0 0 0;
    font-size: 0.95rem;
    color: #a7f3d0;
  }

  .tv-clock-group {
    text-align: right;
  }

  .tv-live-time {
    font-family: var(--font-mono);
    font-size: 2.5rem;
    font-weight: 800;
    color: #f59e0b;
  }

  .tv-live-date {
    font-size: 0.95rem;
    color: #a7f3d0;
  }

  .tv-actions {
    display: flex;
    gap: 8px;
  }

  .btn-close-tv {
    background: rgba(255, 255, 255, 0.1);
    border: none;
    color: white;
    width: 44px;
    height: 44px;
    border-radius: 10px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .tv-body {
    display: flex;
    flex-direction: column;
    gap: 24px;
    margin: auto 0;
  }

  .tv-hero-banner {
    background: linear-gradient(135deg, rgba(5, 150, 105, 0.3), rgba(4, 120, 87, 0.2));
    border: 2px solid #059669;
    border-radius: 20px;
    padding: 24px 36px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .hero-tag {
    font-size: 0.85rem;
    font-weight: 700;
    color: #6ee7b7;
    letter-spacing: 0.08em;
  }

  .hero-prayer-name {
    margin: 4px 0 0 0;
    font-size: 2.2rem;
    font-weight: 800;
  }

  .countdown-tag {
    font-size: 0.8rem;
    font-weight: 700;
    color: #f59e0b;
    letter-spacing: 0.08em;
    display: block;
    text-align: right;
  }

  .hero-timer {
    font-family: var(--font-mono);
    font-size: 3.2rem;
    font-weight: 900;
    color: #ffffff;
  }

  .tv-tarhim-playing-bar {
    background: rgba(245, 158, 11, 0.2);
    border: 1px solid #f59e0b;
    padding: 12px 20px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 1.1rem;
    font-weight: 700;
    color: #fbbf24;
  }

  .tv-prayer-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 16px;
  }

  .tv-prayer-card {
    background: rgba(6, 78, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 16px;
    padding: 24px 16px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .tv-prayer-card.card-active {
    background: linear-gradient(135deg, #059669, #047857);
    border: 3px solid #f59e0b;
    box-shadow: 0 0 30px rgba(245, 158, 11, 0.4);
    transform: scale(1.04);
  }

  .tv-p-name {
    font-size: 1.1rem;
    font-weight: 800;
    color: #a7f3d0;
    letter-spacing: 0.05em;
  }

  .tv-prayer-card.card-active .tv-p-name { color: #ffffff; }

  .tv-p-time {
    font-family: var(--font-mono);
    font-size: 2.2rem;
    font-weight: 800;
  }

  .active-badge {
    font-size: 0.65rem;
    background: #f59e0b;
    color: #111827;
    padding: 2px 8px;
    border-radius: 6px;
    font-weight: 800;
  }

  .tv-running-bar {
    background: rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 12px;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    gap: 16px;
    overflow: hidden;
  }

  .running-tag {
    background: #059669;
    color: white;
    padding: 6px 14px;
    border-radius: 8px;
    font-size: 0.8rem;
    font-weight: 800;
    white-space: nowrap;
  }

  .marquee {
    overflow: hidden;
    white-space: nowrap;
    width: 100%;
  }

  .marquee-track {
    display: inline-block;
    padding-left: 100%;
    animation: marquee 55s linear infinite;
    font-size: 1.1rem;
    font-weight: 700;
    white-space: nowrap;
  }

  .seg-a {
    color: #ffffff;
  }

  .seg-b {
    color: #fbbf24;
  }

  .seg-sep {
    color: #6ee7b7;
  }

  @keyframes marquee {
    0% { transform: translate(0, 0); }
    100% { transform: translate(-100%, 0); }
  }
</style>
