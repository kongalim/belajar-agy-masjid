<script>
  import { 
    Wallet, 
    TrendingUp, 
    TrendingDown, 
    Clock, 
    Calendar, 
    Users, 
    Building, 
    Music, 
    Play, 
    Pause,
    ArrowRight,
    PlusCircle,
    ChevronRight,
    Coins,
    HeartHandshake
  } from '@lucide/svelte';
  import { tarhimPlayer } from '../audioManager.js';
  import { TARHIM_AUDIO_LIST } from '../types.js';

  let { 
    transactions = [], 
    settings = {}, 
    prayerTimes = {}, 
    nextPrayer = null,
    jumatSchedule = [],
    agenda = [],
    selectTab = () => {},
    openAddTransaction = () => {}
  } = $props();

  // Financial calculations
  let totalIncome = $derived(
    transactions
      .filter((t) => t.type === 'infaq_masuk')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  );

  let totalExpense = $derived(
    transactions
      .filter((t) => t.type === 'pengeluaran')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  );

  let netBalance = $derived(totalIncome - totalExpense);

  let kasUtamaBalance = $derived(
    transactions
      .filter((t) => t.account === 'kas_utama' || !t.account)
      .reduce((sum, t) => sum + (t.type === 'infaq_masuk' ? Number(t.amount) : -Number(t.amount)), 0)
  );

  let kasPembangunanBalance = $derived(
    transactions
      .filter((t) => t.account === 'kas_pembangunan')
      .reduce((sum, t) => sum + (t.type === 'infaq_masuk' ? Number(t.amount) : -Number(t.amount)), 0)
  );

  let kasYatimBalance = $derived(
    transactions
      .filter((t) => t.account === 'kas_yatim')
      .reduce((sum, t) => sum + (t.type === 'infaq_masuk' ? Number(t.amount) : -Number(t.amount)), 0)
  );

  // Tarhim player mini control state
  let isPlayingTarhim = $state(false);
  let currentTrackName = $state(TARHIM_AUDIO_LIST[0].name);

  $effect(() => {
    const unsubscribe = tarhimPlayer.subscribe((event, state) => {
      isPlayingTarhim = state.isPlaying;
      if (state.currentTrack) {
        currentTrackName = state.currentTrack.name;
      }
    });
    return () => unsubscribe();
  });

  function toggleTarhim() {
    tarhimPlayer.togglePlay(TARHIM_AUDIO_LIST[0]);
  }

  function formatRupiah(val) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  }

  let nextJumat = $derived(jumatSchedule[0] || null);
  let recentTx = $derived(transactions.slice(0, 5));
</script>

<div class="dashboard-container">
  <!-- Bismillah Decorative Banner -->
  <div class="hero-bismillah">
    <div class="arabic-text">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
    <p class="welcome-text">Selamat Datang di Portal Pengelolaan & Keuangan {settings.mosqueName || 'Masjid'}</p>
  </div>

  <!-- Stat Cards Grid -->
  <div class="stats-grid">
    <div class="stat-card card-emerald">
      <div class="stat-header">
        <span class="stat-title">TOTAL SALDO KAS MASJID</span>
        <div class="stat-icon"><Wallet size={20} /></div>
      </div>
      <div class="stat-amount">{formatRupiah(netBalance)}</div>
      <div class="stat-footer">
        <span class="kas-tag">Kas Utama: {formatRupiah(kasUtamaBalance)}</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-header">
        <span class="stat-title">TOTAL INFAQ & PEMASUKAN</span>
        <div class="stat-icon icon-income"><TrendingUp size={20} /></div>
      </div>
      <div class="stat-amount income-color">+{formatRupiah(totalIncome)}</div>
      <div class="stat-footer">
        <span class="kas-tag text-green">Kotak Jum'at, Subuh, ZIS & Donasi</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-header">
        <span class="stat-title">TOTAL PENGELUARAN</span>
        <div class="stat-icon icon-expense"><TrendingDown size={20} /></div>
      </div>
      <div class="stat-amount expense-color">-{formatRupiah(totalExpense)}</div>
      <div class="stat-footer">
        <span class="kas-tag text-red">PLN, Marbot, Operasional & Kajian</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-header">
        <span class="stat-title">KAS TERIKAT & YATIM</span>
        <div class="stat-icon icon-gold"><HeartHandshake size={20} /></div>
      </div>
      <div class="stat-amount gold-color">{formatRupiah(kasPembangunanBalance + kasYatimBalance)}</div>
      <div class="stat-footer">
        <span class="kas-tag">Pembangunan & Yatim</span>
      </div>
    </div>
  </div>

  <!-- Prayer Schedule Banner & Tarhim Player Bar -->
  <div class="section-grid">
    <div class="card prayer-card">
      <div class="card-header">
        <div class="header-title">
          <Clock size={20} class="text-emerald" />
          <h3>Jadwal Sholat Hari Ini</h3>
        </div>
        <button class="link-btn" onclick={() => selectTab('prayer')}>
          <span>Lihat Selengkapnya</span>
          <ChevronRight size={16} />
        </button>
      </div>

      <div class="prayers-row">
        <div class="prayer-item {nextPrayer?.next?.key === 'subuh' ? 'active-prayer' : ''}">
          <span class="p-name">Subuh</span>
          <span class="p-time">{prayerTimes.subuh || '04:35'}</span>
        </div>
        <div class="prayer-item {nextPrayer?.next?.key === 'dzuhur' ? 'active-prayer' : ''}">
          <span class="p-name">Dzuhur</span>
          <span class="p-time">{prayerTimes.dzuhur || '11:58'}</span>
        </div>
        <div class="prayer-item {nextPrayer?.next?.key === 'ashar' ? 'active-prayer' : ''}">
          <span class="p-name">Ashar</span>
          <span class="p-time">{prayerTimes.ashar || '15:15'}</span>
        </div>
        <div class="prayer-item {nextPrayer?.next?.key === 'maghrib' ? 'active-prayer' : ''}">
          <span class="p-name">Maghrib</span>
          <span class="p-time">{prayerTimes.maghrib || '18:02'}</span>
        </div>
        <div class="prayer-item {nextPrayer?.next?.key === 'isya' ? 'active-prayer' : ''}">
          <span class="p-name">Isya</span>
          <span class="p-time">{prayerTimes.isya || '19:12'}</span>
        </div>
      </div>

      <!-- Quick Audio Tarhim Bar -->
      <div class="audio-tarhim-bar">
        <div class="tarhim-left">
          <div class="tarhim-badge"><Music size={16} /> Tarhim & Audio</div>
          <span class="tarhim-track">{currentTrackName}</span>
        </div>
        <div class="tarhim-right">
          <button class="btn-play-mini {isPlayingTarhim ? 'playing' : ''}" onclick={toggleTarhim}>
            {#if isPlayingTarhim}
              <Pause size={16} /> <span>Jeda Tarhim</span>
            {:else}
              <Play size={16} /> <span>Putar Tarhim MP3</span>
            {/if}
          </button>
          <button class="btn-subtle" onclick={() => selectTab('prayer')}>Pengaturan MP3</button>
        </div>
      </div>
    </div>

    <!-- Jum'at Officer Card -->
    {#if nextJumat}
      <div class="card jumat-card">
        <div class="card-header">
          <div class="header-title">
            <Calendar size={20} class="text-gold" />
            <h3>Petugas Sholat Jum'at</h3>
          </div>
          <span class="date-badge">{nextJumat.date}</span>
        </div>

        <div class="jumat-body">
          <div class="topic-box">
            <span class="label">Tema Khutbah:</span>
            <p class="topic-title">"{nextJumat.topic}"</p>
          </div>

          <div class="officer-grid">
            <div class="officer-item">
              <span class="off-role">Khotib</span>
              <span class="off-name">{nextJumat.khotib}</span>
            </div>
            <div class="officer-item">
              <span class="off-role">Imam</span>
              <span class="off-name">{nextJumat.imam}</span>
            </div>
            <div class="officer-item">
              <span class="off-role">Muadzin</span>
              <span class="off-name">{nextJumat.muadzin}</span>
            </div>
            <div class="officer-item">
              <span class="off-role">Bilal</span>
              <span class="off-name">{nextJumat.bilal}</span>
            </div>
          </div>
        </div>
      </div>
    {/if}
  </div>

  <!-- Recent Transactions Table -->
  <div class="card table-card">
    <div class="card-header">
      <div class="header-title">
        <Coins size={20} class="text-emerald" />
        <h3>Transaksi Keuangan Terbaru</h3>
      </div>
      <div class="header-actions">
        <button class="btn-sm btn-emerald" onclick={openAddTransaction}>+ Tambah Transaksi</button>
        <button class="link-btn" onclick={() => selectTab('finance')}>
          <span>Lihat Semua Kas</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>

    <div class="table-responsive">
      <table class="data-table">
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Keterangan Transaksi</th>
            <th>Jenis Kas</th>
            <th>Rekening Kas</th>
            <th>Nominal (Rp)</th>
          </tr>
        </thead>
        <tbody>
          {#each recentTx as tx}
            <tr>
              <td>{tx.date}</td>
              <td class="tx-title">
                <span class="title-text">{tx.title}</span>
                {#if tx.notes}
                  <span class="notes-sub">{tx.notes}</span>
                {/if}
              </td>
              <td>
                <span class="type-pill {tx.type}">
                  {tx.type === 'infaq_masuk' ? 'Pemasukan' : 'Pengeluaran'}
                </span>
              </td>
              <td><span class="account-pill">{tx.account?.replace('_', ' ').toUpperCase()}</span></td>
              <td class="amount-col {tx.type === 'infaq_masuk' ? 'income' : 'expense'}">
                {tx.type === 'infaq_masuk' ? '+' : '-'}{formatRupiah(tx.amount)}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<style>
  .dashboard-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .hero-bismillah {
    background: linear-gradient(135deg, rgba(5, 150, 105, 0.15), rgba(4, 120, 87, 0.05));
    border: 1px solid rgba(5, 150, 105, 0.25);
    border-radius: 16px;
    padding: 24px;
    text-align: center;
  }

  .arabic-text {
    font-family: 'Amiri', 'Traditional Arabic', serif;
    font-size: 1.8rem;
    font-weight: 700;
    color: var(--emerald-accent);
    margin-bottom: 6px;
  }

  .welcome-text {
    font-size: 0.95rem;
    color: var(--text-muted);
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
  }

  .stat-card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 14px;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  }

  .card-emerald {
    background: linear-gradient(135deg, #059669, #047857);
    color: #ffffff;
    border: none;
  }

  .card-emerald .stat-title,
  .card-emerald .kas-tag {
    color: rgba(255, 255, 255, 0.85);
  }

  .card-emerald .stat-amount {
    color: #ffffff;
  }

  .stat-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .stat-title {
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--text-muted);
    letter-spacing: 0.04em;
  }

  .stat-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-hover);
    color: var(--emerald-accent);
  }

  .icon-income { color: #10b981; background: rgba(16, 185, 129, 0.1); }
  .icon-expense { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
  .icon-gold { color: #f59e0b; background: rgba(245, 158, 11, 0.1); }

  .stat-amount {
    font-family: var(--font-mono);
    font-size: 1.35rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .income-color { color: #10b981; }
  .expense-color { color: #ef4444; }
  .gold-color { color: #f59e0b; }

  .stat-footer {
    font-size: 0.75rem;
  }

  .kas-tag {
    color: var(--text-muted);
  }

  .section-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 20px;
  }

  .card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 14px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .header-title {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .header-title h3 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .link-btn {
    background: transparent;
    border: none;
    color: var(--emerald-accent);
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .prayers-row {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
  }

  .prayer-item {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    border-radius: 10px;
    padding: 12px 8px;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .prayer-item.active-prayer {
    background: linear-gradient(135deg, rgba(5, 150, 105, 0.2), rgba(4, 120, 87, 0.15));
    border-color: var(--emerald-accent);
    box-shadow: 0 0 12px rgba(5, 150, 105, 0.2);
  }

  .p-name {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-weight: 600;
  }

  .p-time {
    font-family: var(--font-mono);
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .audio-tarhim-bar {
    background: rgba(217, 119, 6, 0.08);
    border: 1px solid rgba(217, 119, 6, 0.25);
    border-radius: 10px;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .tarhim-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .tarhim-badge {
    font-size: 0.75rem;
    font-weight: 700;
    color: #d97706;
    display: flex;
    align-items: center;
    gap: 6px;
    background: rgba(217, 119, 6, 0.15);
    padding: 4px 8px;
    border-radius: 6px;
  }

  .tarhim-track {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-heading);
  }

  .tarhim-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .btn-play-mini {
    background: #d97706;
    color: #ffffff;
    border: none;
    padding: 6px 14px;
    border-radius: 8px;
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .btn-play-mini.playing {
    background: #dc2626;
  }

  .btn-subtle {
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 0.8rem;
    cursor: pointer;
    text-decoration: underline;
  }

  .jumat-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .topic-box {
    background: var(--bg-hover);
    padding: 10px 14px;
    border-radius: 8px;
    border-left: 3px solid #f59e0b;
  }

  .label {
    font-size: 0.72rem;
    color: var(--text-muted);
    font-weight: 600;
  }

  .topic-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--text-heading);
    margin-top: 2px;
  }

  .officer-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .officer-item {
    display: flex;
    flex-direction: column;
    background: var(--bg-hover);
    padding: 8px 12px;
    border-radius: 8px;
  }

  .off-role {
    font-size: 0.68rem;
    color: var(--text-muted);
    font-weight: 600;
    text-transform: uppercase;
  }

  .off-name {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .btn-sm {
    padding: 6px 12px;
    font-size: 0.8rem;
    border-radius: 6px;
    border: none;
    font-weight: 600;
    cursor: pointer;
  }

  .btn-emerald {
    background: #059669;
    color: white;
  }

  .table-responsive {
    overflow-x: auto;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 0.88rem;
  }

  .data-table th {
    padding: 10px 14px;
    background: var(--bg-hover);
    color: var(--text-muted);
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    border-bottom: 1px solid var(--border-color);
  }

  .data-table td {
    padding: 12px 14px;
    border-bottom: 1px solid var(--border-color);
    color: var(--text-heading);
  }

  .tx-title {
    display: flex;
    flex-direction: column;
  }

  .title-text {
    font-weight: 600;
  }

  .notes-sub {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .type-pill {
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 0.72rem;
    font-weight: 700;
  }

  .type-pill.infaq_masuk {
    background: rgba(16, 185, 129, 0.15);
    color: #10b981;
  }

  .type-pill.pengeluaran {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
  }

  .account-pill {
    font-size: 0.72rem;
    background: var(--bg-hover);
    padding: 3px 8px;
    border-radius: 6px;
    color: var(--text-muted);
    font-weight: 600;
  }

  .amount-col {
    font-family: var(--font-mono);
    font-weight: 700;
  }

  .amount-col.income { color: #10b981; }
  .amount-col.expense { color: #ef4444; }

  @media (max-width: 900px) {
    .section-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
