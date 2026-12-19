<script>
  import { 
    LayoutDashboard, 
    Wallet, 
    Clock, 
    Users, 
    Settings,
    Coffee
  } from '@lucide/svelte';

  let { 
    activeTab = 'dashboard', 
    isCollapsed = false,
    donationUrl = '',
    donationLabel = 'Traktir Kopi Pengembang',
    selectTab = () => {}, 
    openSettings = () => {} 
  } = $props();

  const DEFAULT_DONATION_URL = 'https://sociabuzz.com/kongme/tribe';
  const effectiveDonationUrl = $derived(donationUrl || DEFAULT_DONATION_URL);
  const effectiveDonationLabel = $derived(donationLabel || 'Traktir Kopi Pengembang');

  const menuItems = [
    { id: 'dashboard', label: 'Beranda Utama', icon: LayoutDashboard },
    { id: 'finance', label: 'Akuntansi & Keuangan', icon: Wallet, badge: 'Kas' },
    { id: 'prayer', label: 'Jadwal Sholat & Tarhim', icon: Clock, badge: 'MP3' },
    { id: 'management', label: 'Pengelolaan Masjid', icon: Users, badge: 'Aset/Jum\'at' }
  ];
</script>

<aside class="sidebar {isCollapsed ? 'collapsed' : ''}">
  <div class="sidebar-menu">
    {#if !isCollapsed}
      <span class="menu-heading">NAVIGASI UTAMA</span>
    {/if}

    {#each menuItems as item}
      {@const IconComponent = item.icon}
      <button 
        class="menu-item {activeTab === item.id ? 'active' : ''}"
        onclick={() => selectTab(item.id)}
        title={isCollapsed ? item.label : ''}
      >
        <div class="item-icon">
          <IconComponent size={20} />
        </div>
        {#if !isCollapsed}
          <span class="item-label">{item.label}</span>
          {#if item.badge}
            <span class="item-badge">{item.badge}</span>
          {/if}
        {/if}
      </button>
    {/each}
  </div>

  <div class="sidebar-footer">
    <a
      class="footer-item donate-item"
      href={effectiveDonationUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={isCollapsed ? effectiveDonationLabel : ''}
    >
      <Coffee size={18} />
      {#if !isCollapsed}
        <span>{effectiveDonationLabel}</span>
      {/if}
    </a>

    <button class="footer-item" onclick={openSettings} title={isCollapsed ? 'Pengaturan Masjid' : ''}>
      <Settings size={18} />
      {#if !isCollapsed}
        <span>Pengaturan Masjid</span>
      {/if}
    </button>
  </div>
</aside>

<style>
  .sidebar {
    width: 240px;
    background: var(--card-bg);
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 16px 12px;
    height: calc(100vh - 61px);
    position: sticky;
    top: 61px;
    flex-shrink: 0;
    transition: width 0.25s ease;
  }

  .sidebar.collapsed {
    width: 68px;
    padding: 16px 8px;
  }

  .sidebar-menu {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .menu-heading {
    font-size: 0.65rem;
    font-weight: 700;
    color: var(--text-muted);
    letter-spacing: 0.08em;
    padding: 0 10px 6px 10px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
    width: 100%;
  }

  .collapsed .menu-item {
    justify-content: center;
    padding: 10px 0;
  }

  .menu-item:hover {
    background: var(--bg-hover);
    color: var(--text-heading);
  }

  .menu-item.active {
    background: linear-gradient(135deg, rgba(5, 150, 105, 0.15), rgba(4, 120, 87, 0.1));
    color: var(--emerald-accent);
    border-left: 4px solid var(--emerald-accent);
  }

  .item-icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .item-label {
    flex-grow: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .item-badge {
    font-size: 0.65rem;
    background: rgba(217, 119, 6, 0.2);
    color: #f59e0b;
    padding: 2px 5px;
    border-radius: 5px;
    font-weight: 700;
  }

  .sidebar-footer {
    border-top: 1px solid var(--border-color);
    padding-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .footer-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    background: transparent;
    border: 1px solid var(--border-color);
    color: var(--text-muted);
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    width: 100%;
  }

  .collapsed .footer-item {
    justify-content: center;
    padding: 10px 0;
  }

  .footer-item:hover {
    background: var(--bg-hover);
    color: var(--text-heading);
  }

  .donate-item {
    text-decoration: none;
    color: #f59e0b;
    border-color: rgba(217, 119, 6, 0.45);
    background: linear-gradient(135deg, rgba(217, 119, 6, 0.14), rgba(217, 119, 6, 0.04));
  }

  .donate-item:hover {
    background: rgba(217, 119, 6, 0.22);
    color: #fbbf24;
  }

  @media (max-width: 768px) {
    .sidebar {
      width: 100%;
      height: auto;
      position: relative;
      top: 0;
    }
  }
</style>
