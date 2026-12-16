<script>
  import { Tv, Moon, Sun, Clock, PlusCircle, Landmark, Lock, LogOut, ShieldCheck, PanelLeftClose, PanelLeftOpen } from '@lucide/svelte';

  let { 
    mosqueName = 'Masjid Agung Al-Falah',
    logoDataUrl = '',
    isDarkMode = true,
    isLoggedIn = false,
    currentUser = null,
    isSidebarCollapsed = false,
    toggleSidebar = () => {},
    toggleDarkMode = () => {},
    openTvDisplay = () => {},
    openAddTransaction = () => {},
    openLoginModal = () => {},
    handleLogout = () => {},
    nextPrayer = null,
    currentTimeStr = ''
  } = $props();

  let formattedDate = $derived(
    new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  );
</script>

<header class="navbar">
  <div class="nav-left">
    <button class="btn-toggle-sidebar" onclick={toggleSidebar} title={isSidebarCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}>
      {#if isSidebarCollapsed}
        <PanelLeftOpen size={20} />
      {:else}
        <PanelLeftClose size={20} />
      {/if}
    </button>

    <div class="logo-icon">
      {#if logoDataUrl}
        <img src={logoDataUrl} alt="Logo {mosqueName}" class="logo-img" />
      {:else}
        <Landmark size={24} />
      {/if}
    </div>

    <div class="title-box">
      <h1 class="mosque-title">{mosqueName}</h1>
      <div class="subtitle-row">
        <span class="subtitle">Sistem Informasi Keuangan & Management Masjid</span>
        {#if isLoggedIn}
          <span class="auth-role-badge">
            <ShieldCheck size={12} /> Admin
          </span>
        {/if}
      </div>
    </div>
  </div>

  <div class="nav-center">
    <div class="time-card">
      <Clock size={18} class="clock-icon" />
      <div class="time-info">
        <span class="live-clock">{currentTimeStr}</span>
        <span class="live-date">{formattedDate}</span>
      </div>
    </div>

    {#if nextPrayer}
      <div class="next-prayer-badge">
        <span class="badge-label">Menuju {nextPrayer.next.name}</span>
        <span class="badge-timer">{nextPrayer.countdownFormatted}</span>
      </div>
    {/if}
  </div>

  <div class="nav-right">
    <button class="btn btn-emerald" onclick={openAddTransaction} title="Tambah Transaksi Kas">
      <PlusCircle size={18} />
      <span class="btn-text">+ Transaksi Kas</span>
    </button>

    <button class="btn btn-gold" onclick={openTvDisplay} title="Mode Tampilan TV Digital Masjid">
      <Tv size={18} />
      <span class="btn-text">Display TV</span>
    </button>

    {#if isLoggedIn}
      <div class="user-profile-badge">
        <span class="u-name">{currentUser?.username || 'Pengurus'}</span>
        <button class="btn-logout" onclick={handleLogout} title="Keluar / Logout">
          <LogOut size={16} />
        </button>
      </div>
    {:else}
      <button class="btn btn-outline-auth" onclick={openLoginModal} title="Login Pengurus / Takmir">
        <Lock size={16} />
        <span class="btn-text">Login Admin</span>
      </button>
    {/if}

    <button class="btn-icon-mode" onclick={toggleDarkMode} title={isDarkMode ? 'Mode Terang' : 'Mode Gelap'}>
      {#if isDarkMode}
        <Sun size={20} />
      {:else}
        <Moon size={20} />
      {/if}
    </button>
  </div>
</header>

<style>
  .navbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 20px;
    background: var(--card-bg);
    border-bottom: 1px solid var(--border-color);
    backdrop-filter: blur(12px);
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .nav-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .btn-toggle-sidebar {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    width: 38px;
    height: 38px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .btn-toggle-sidebar:hover {
    background: var(--border-color);
  }

  .logo-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: linear-gradient(135deg, #059669, #047857);
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(5, 150, 105, 0.3);
    overflow: hidden;
  }

  .logo-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #fff;
  }

  .title-box {
    display: flex;
    flex-direction: column;
  }

  .mosque-title {
    font-size: 1.05rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-heading);
    letter-spacing: -0.01em;
  }

  .subtitle-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .subtitle {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .auth-role-badge {
    font-size: 0.65rem;
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
    padding: 1px 5px;
    border-radius: 4px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .nav-center {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .time-card {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--bg-hover);
    padding: 4px 12px;
    border-radius: 8px;
    border: 1px solid var(--border-color);
  }

  .live-clock {
    font-family: var(--font-mono);
    font-size: 0.98rem;
    font-weight: 700;
    color: var(--emerald-accent);
  }

  .live-date {
    font-size: 0.68rem;
    color: var(--text-muted);
    display: block;
  }

  .next-prayer-badge {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    background: linear-gradient(135deg, rgba(217, 119, 6, 0.15), rgba(245, 158, 11, 0.08));
    border: 1px solid rgba(245, 158, 11, 0.3);
    padding: 3px 10px;
    border-radius: 8px;
  }

  .badge-label {
    font-size: 0.65rem;
    font-weight: 600;
    color: #f59e0b;
    text-transform: uppercase;
  }

  .badge-timer {
    font-family: var(--font-mono);
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .nav-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-radius: 8px;
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: all 0.2s ease;
  }

  .btn-emerald { background: #059669; color: #ffffff; }
  .btn-gold { background: #d97706; color: #ffffff; }
  .btn-outline-auth { background: transparent; border: 1px solid var(--border-color); color: var(--text-heading); }

  .user-profile-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    padding: 4px 8px;
    border-radius: 8px;
  }

  .u-name {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--emerald-accent);
  }

  .btn-logout {
    background: transparent;
    border: none;
    color: #ef4444;
    cursor: pointer;
    display: flex;
    align-items: center;
  }

  .btn-icon-mode {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    border: 1px solid var(--border-color);
    background: var(--bg-hover);
    color: var(--text-heading);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  @media (max-width: 1100px) {
    .nav-center { display: none; }
    .btn-text { display: none; }
    .subtitle { display: none; }
  }
</style>
