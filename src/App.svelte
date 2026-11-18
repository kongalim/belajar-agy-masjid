<script>
  import { onMount } from 'svelte';
  import { CheckCircle2 } from '@lucide/svelte';
  import Navbar from './lib/components/Navbar.svelte';
  import Sidebar from './lib/components/Sidebar.svelte';
  import Dashboard from './lib/components/Dashboard.svelte';
  import FinanceModule from './lib/components/FinanceModule.svelte';
  import PrayerModule from './lib/components/PrayerModule.svelte';
  import ManagementModule from './lib/components/ManagementModule.svelte';
  import TvDisplayModal from './lib/components/TvDisplayModal.svelte';
  import SettingsModal from './lib/components/SettingsModal.svelte';
  import AddTransactionModal from './lib/components/AddTransactionModal.svelte';
  import LoginModal from './lib/components/LoginModal.svelte';
  import DeleteConfirmModal from './lib/components/DeleteConfirmModal.svelte';

  import { loadAllInitialData, setStoredData, getStoredData, STORAGE_KEYS } from './lib/storage.js';
  import { calculateRawPrayerTimes, applyOffsets, getNextPrayer } from './lib/prayerTimes.js';
  import { tarhimPlayer } from './lib/audioManager.js';

  // Master State
  let activeTab = $state('dashboard');
  let isDarkMode = $state(true);
  let isSidebarCollapsed = $state(false);
  let currentTime = $state(new Date());

  // Toast Notification State
  let toastMessage = $state('');
  let toastType = $state('success');

  function triggerToast(msg, type = 'success') {
    toastMessage = msg;
    toastType = type;
    setTimeout(() => {
      toastMessage = '';
    }, 3500);
  }

  // Authentication State
  let isLoggedIn = $state(getStoredData('sikaa_auth_loggedin', false));
  let currentUser = $state(getStoredData('sikaa_auth_user', { username: 'Admin DMI', role: 'Bendahara' }));
  let showLoginModal = $state(false);

  // Data State loaded from localStorage
  let data = $state(loadAllInitialData());

  let showTvModal = $state(false);
  let showSettingsModal = $state(false);
  let showAddTxModal = $state(false);
  let editingTransaction = $state(null);

  // Delete Confirmation Modal State
  let deleteTarget = $state(null); // { title, subtitle, action }

  // Live timer interval
  onMount(() => {
    // Theme sync
    document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light';

    const timer = setInterval(() => {
      currentTime = new Date();
    }, 1000);

    return () => clearInterval(timer);
  });

  function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light';
  }

  function toggleSidebar() {
    isSidebarCollapsed = !isSidebarCollapsed;
  }

  // Authentication Handlers
  function handleLoginSuccess(userObj) {
    isLoggedIn = true;
    currentUser = userObj;
    setStoredData('sikaa_auth_loggedin', true);
    setStoredData('sikaa_auth_user', userObj);
    showLoginModal = false;
    triggerToast(`Selamat datang, ${userObj.username}! Mode Admin aktif.`);
  }

  function handleLogout() {
    isLoggedIn = false;
    currentUser = null;
    setStoredData('sikaa_auth_loggedin', false);
    setStoredData('sikaa_auth_user', null);
    triggerToast('Anda telah keluar dari Mode Admin.', 'info');
  }

  function requireAuth(actionCallback) {
    if (!isLoggedIn) {
      showLoginModal = true;
    } else {
      actionCallback();
    }
  }

  // Live calculation of Prayer Times & Countdown
  let rawPrayerTimes = $derived(
    calculateRawPrayerTimes(currentTime, data.settings.lat || -6.2088, data.settings.lng || 106.8456)
  );

  let calculatedPrayerTimes = $derived(
    applyOffsets(rawPrayerTimes, data.settings.prayerOffsets)
  );

  let nextPrayer = $derived(
    getNextPrayer(calculatedPrayerTimes)
  );

  let currentTimeFormatted = $derived(
    currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  // Auto-play Tarhim check logic
  let hasTriggeredAutoTarhim = $state(false);
  $effect(() => {
    if (nextPrayer && data.settings.audioSettings?.autoPlayBeforeAdhan) {
      const autoMins = data.settings.audioSettings?.autoPlayMinutes || 10;
      const targetSecs = autoMins * 60;
      
      if (nextPrayer.secondsLeft <= targetSecs && nextPrayer.secondsLeft > targetSecs - 5 && !hasTriggeredAutoTarhim) {
        hasTriggeredAutoTarhim = true;
        console.log(`Auto playing Tarhim ${autoMins} mins before Adhan...`);
        tarhimPlayer.playSynthesizedTarhim();
      } else if (nextPrayer.secondsLeft > targetSecs + 10) {
        hasTriggeredAutoTarhim = false;
      }
    }
  });

  // State Handler Functions
  function updateSettings(newPartialSettings) {
    data.settings = { ...data.settings, ...newPartialSettings };
    setStoredData(STORAGE_KEYS.SETTINGS, data.settings);
    triggerToast('Pengaturan Masjid berhasil diperbarui!');
  }

  function saveTransaction(tx) {
    const existingIndex = data.transactions.findIndex((t) => t.id === tx.id);
    if (existingIndex >= 0) {
      // Update existing (CRUD - Update)
      data.transactions[existingIndex] = tx;
      triggerToast('Transaksi kas berhasil diperbarui (Edit)!');
    } else {
      // Create new (CRUD - Create)
      data.transactions = [tx, ...data.transactions];
      triggerToast('Transaksi kas baru berhasil dicatat!');
    }
    setStoredData(STORAGE_KEYS.TRANSACTIONS, data.transactions);
    editingTransaction = null;
    showAddTxModal = false;
  }

  function editTransaction(tx) {
    requireAuth(() => {
      editingTransaction = tx;
      showAddTxModal = true;
    });
  }

  // Deletion with confirmation popup modal
  function requestDeleteTransaction(id) {
    requireAuth(() => {
      const target = data.transactions.find((t) => t.id === id);
      const titleStr = target ? target.title : 'Transaksi ini';
      const amountStr = target ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(target.amount) : '';

      deleteTarget = {
        title: titleStr,
        subtitle: `Nominal: ${amountStr}`,
        action: () => {
          data.transactions = data.transactions.filter((t) => t.id !== id);
          setStoredData(STORAGE_KEYS.TRANSACTIONS, data.transactions);
          triggerToast('Transaksi kas berhasil dihapus!', 'info');
          deleteTarget = null;
        }
      };
    });
  }

  function addAsset(asset) {
    requireAuth(() => {
      data.assets = [asset, ...data.assets];
      setStoredData(STORAGE_KEYS.ASSETS, data.assets);
      triggerToast('Inventaris aset baru berhasil disimpan!');
    });
  }

  function requestDeleteAsset(id) {
    requireAuth(() => {
      const target = data.assets.find((a) => a.id === id);
      const titleStr = target ? target.name : 'Aset ini';

      deleteTarget = {
        title: titleStr,
        subtitle: target ? `Kode: ${target.code}` : '',
        action: () => {
          data.assets = data.assets.filter((a) => a.id !== id);
          setStoredData(STORAGE_KEYS.ASSETS, data.assets);
          triggerToast('Aset inventaris berhasil dihapus!', 'info');
          deleteTarget = null;
        }
      };
    });
  }

  function addOfficer(officer) {
    requireAuth(() => {
      data.officers = [...data.officers, officer];
      setStoredData(STORAGE_KEYS.OFFICERS, data.officers);
      triggerToast('Pengurus DMI berhasil ditambah!');
    });
  }

  function addAgenda(agendaItem) {
    requireAuth(() => {
      data.agenda = [agendaItem, ...data.agenda];
      setStoredData(STORAGE_KEYS.AGENDA, data.agenda);
      triggerToast('Agenda kajian berhasil disimpan!');
    });
  }

  // Jadwal Petugas Jum'at (CRUD)
  function saveJumat(jumat) {
    data.jumatSchedule = data.jumatSchedule || [];
    try {
      const existingIndex = data.jumatSchedule.findIndex((j) => j.id === jumat.id);
      if (existingIndex >= 0) {
        // Update existing (CRUD - Update)
        data.jumatSchedule[existingIndex] = jumat;
        triggerToast("Jadwal Petugas Jum'at berhasil diperbarui (Edit)!");
      } else {
        // Create new (CRUD - Create)
        data.jumatSchedule = [jumat, ...data.jumatSchedule];
        triggerToast("Jadwal Petugas Jum'at baru berhasil disimpan!");
      }
      setStoredData(STORAGE_KEYS.JUMAT_SCHEDULE, data.jumatSchedule);
    } catch (err) {
      console.error('Gagal menyimpan jadwal Jum\'at:', err);
      triggerToast('Gagal menyimpan jadwal Jum\'at: ' + err.message, 'info');
    }
  }

  function requestDeleteJumat(id) {
    requireAuth(() => {
      const target = (data.jumatSchedule || []).find((j) => j.id === id);
      const titleStr = target ? `Jum'at, ${target.date} (${target.pekan || '-'})` : 'Jadwal ini';

      deleteTarget = {
        title: titleStr,
        subtitle: target ? `Khotib: ${target.khotib} • Imam: ${target.imam}` : '',
        action: () => {
          data.jumatSchedule = (data.jumatSchedule || []).filter((j) => j.id !== id);
          setStoredData(STORAGE_KEYS.JUMAT_SCHEDULE, data.jumatSchedule);
          triggerToast("Jadwal Petugas Jum'at berhasil dihapus!", 'info');
          deleteTarget = null;
        }
      };
    });
  }

  // Jadwal Imam & Muadzin Harian (Subuh - Isya) CRUD
  function saveDailyOfficer(schedule) {
    data.dailyOfficers = data.dailyOfficers || [];
    try {
      const existingIndex = data.dailyOfficers.findIndex((d) => d.id === schedule.id);
      if (existingIndex >= 0) {
        // Update existing (CRUD - Update)
        data.dailyOfficers[existingIndex] = schedule;
        triggerToast('Jadwal Imam & Muadzin harian berhasil diperbarui (Edit)!');
      } else {
        // Create new (CRUD - Create)
        data.dailyOfficers = [schedule, ...data.dailyOfficers];
        triggerToast('Jadwal Imam & Muadzin harian baru berhasil disimpan!');
      }
      setStoredData(STORAGE_KEYS.DAILY_OFFICERS, data.dailyOfficers);
    } catch (err) {
      console.error('Gagal menyimpan jadwal harian:', err);
      triggerToast('Gagal menyimpan jadwal harian: ' + err.message, 'info');
    }
  }

  function requestDeleteDailyOfficer(id) {
    requireAuth(() => {
      const target = (data.dailyOfficers || []).find((d) => d.id === id);
      const titleStr = target ? `Jadwal ${target.date}` : 'Jadwal ini';

      deleteTarget = {
        title: titleStr,
        subtitle: 'Jadwal Imam & Muadzin harian (Subuh - Isya)',
        action: () => {
          data.dailyOfficers = (data.dailyOfficers || []).filter((d) => d.id !== id);
          setStoredData(STORAGE_KEYS.DAILY_OFFICERS, data.dailyOfficers);
          triggerToast('Jadwal Imam & Muadzin harian berhasil dihapus!', 'info');
          deleteTarget = null;
        }
      };
    });
  }
</script>

<div class="app-layout">
  <!-- Toast Notification Banner -->
  {#if toastMessage}
    <div class="toast-notification {toastType}">
      <CheckCircle2 size={18} />
      <span>{toastMessage}</span>
    </div>
  {/if}

  <Navbar 
    mosqueName={data.settings.mosqueName}
    {isDarkMode}
    {isLoggedIn}
    {currentUser}
    {isSidebarCollapsed}
    {toggleSidebar}
    {toggleDarkMode}
    openTvDisplay={() => (showTvModal = true)}
    openAddTransaction={() => requireAuth(() => { editingTransaction = null; showAddTxModal = true; })}
    openLoginModal={() => (showLoginModal = true)}
    {handleLogout}
    {nextPrayer}
    currentTimeStr={currentTimeFormatted}
  />

  <div class="app-main-body">
    <Sidebar 
      {activeTab} 
      isCollapsed={isSidebarCollapsed}
      selectTab={(tab) => (activeTab = tab)}
      openSettings={() => requireAuth(() => (showSettingsModal = true))}
    />

    <main class="content-area">
      {#if activeTab === 'dashboard'}
        <Dashboard 
          transactions={data.transactions}
          settings={data.settings}
          prayerTimes={calculatedPrayerTimes}
          {nextPrayer}
          jumatSchedule={data.jumatSchedule}
          agenda={data.agenda}
          selectTab={(tab) => (activeTab = tab)}
          openAddTransaction={() => requireAuth(() => { editingTransaction = null; showAddTxModal = true; })}
        />
      {:else if activeTab === 'finance'}
        <FinanceModule 
          transactions={data.transactions}
          onAddTransaction={() => requireAuth(() => { editingTransaction = null; showAddTxModal = true; })}
          onEditTransaction={editTransaction}
          onDeleteTransaction={requestDeleteTransaction}
        />
      {:else if activeTab === 'prayer'}
        <PrayerModule 
          settings={data.settings}
          prayerTimes={calculatedPrayerTimes}
          {nextPrayer}
          onUpdateSettings={(newSet) => requireAuth(() => updateSettings(newSet))}
        />
      {:else if activeTab === 'management'}
        <ManagementModule 
          jumatSchedule={data.jumatSchedule}
          dailyOfficers={data.dailyOfficers}
          assets={data.assets}
          officers={data.officers}
          agenda={data.agenda}
          onSaveJumat={saveJumat}
          onDeleteJumat={requestDeleteJumat}
          onSaveDailyOfficer={saveDailyOfficer}
          onDeleteDailyOfficer={requestDeleteDailyOfficer}
          onAddAsset={addAsset}
          onDeleteAsset={requestDeleteAsset}
          onAddOfficer={addOfficer}
          onAddAgenda={addAgenda}
        />
      {/if}
    </main>
  </div>

  <!-- Modals -->
  {#if showTvModal}
    <TvDisplayModal 
      settings={data.settings}
      prayerTimes={calculatedPrayerTimes}
      {nextPrayer}
      currentTimeStr={currentTimeFormatted}
      onClose={() => (showTvModal = false)}
    />
  {/if}

  {#if showSettingsModal}
    <SettingsModal 
      settings={data.settings}
      onSave={updateSettings}
      onClose={() => (showSettingsModal = false)}
    />
  {/if}

  {#if showAddTxModal}
    <AddTransactionModal 
      initialData={editingTransaction}
      transactions={data.transactions}
      onSave={saveTransaction}
      onClose={() => { showAddTxModal = false; editingTransaction = null; }}
    />
  {/if}

  {#if showLoginModal}
    <LoginModal 
      onLoginSuccess={handleLoginSuccess}
      onClose={() => (showLoginModal = false)}
    />
  {/if}

  {#if deleteTarget}
    <DeleteConfirmModal 
      itemTitle={deleteTarget.title}
      itemSubtitle={deleteTarget.subtitle}
      onConfirm={deleteTarget.action}
      onCancel={() => (deleteTarget = null)}
    />
  {/if}
</div>

<style>
  .app-layout {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    width: 100%;
    overflow-x: hidden;
    position: relative;
  }

  .toast-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    padding: 12px 20px;
    border-radius: 10px;
    font-size: 0.88rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 10px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    animation: slideIn 0.3s ease-out;
  }

  .toast-notification.success {
    background: #059669;
    color: white;
  }

  .toast-notification.info {
    background: #2563eb;
    color: white;
  }

  @keyframes slideIn {
    from { transform: translateY(-20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  .app-main-body {
    display: flex;
    flex: 1;
    width: 100%;
  }

  .content-area {
    flex: 1;
    padding: 20px 24px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    overflow-x: hidden;
  }

  @media (max-width: 768px) {
    .app-main-body {
      flex-direction: column;
    }
    .content-area {
      padding: 12px;
    }
  }
</style>
