<script>
  import { 
    Users, 
    Calendar, 
    CalendarDays,
    Building, 
    BookOpen, 
    PlusCircle, 
    Trash2, 
    Edit, 
    CheckCircle2, 
    AlertTriangle, 
    Wrench,
    Tag,
    Phone,
    Move,
    X
  } from '@lucide/svelte';
  import { draggable } from '../draggable.js';

  const DEFAULT_NOOP = () => {};

  let { 
    jumatSchedule = [], 
    dailyOfficers = [],
    assets = [], 
    officers = [], 
    agenda = [],
    onSaveJumat = DEFAULT_NOOP,
    onDeleteJumat = DEFAULT_NOOP,
    onSaveDailyOfficer = DEFAULT_NOOP,
    onDeleteDailyOfficer = DEFAULT_NOOP,
    onAddAsset = DEFAULT_NOOP,
    onDeleteAsset = DEFAULT_NOOP,
    onSaveOfficer = DEFAULT_NOOP,
    onDeleteOfficer = DEFAULT_NOOP,
    onAddAgenda = DEFAULT_NOOP
  } = $props();

  let activeSubTab = $state('jumat'); // 'jumat' | 'daily' | 'assets' | 'officers' | 'agenda'

  const PRAYER_LIST = [
    { key: 'subuh', label: 'Subuh', imamField: 'imamSubuh', muadzinField: 'muadzinSubuh' },
    { key: 'dzuhur', label: 'Dzuhur', imamField: 'imamDzuhur', muadzinField: 'muadzinDzuhur' },
    { key: 'ashar', label: 'Ashar', imamField: 'imamAshar', muadzinField: 'muadzinAshar' },
    { key: 'maghrib', label: 'Maghrib', imamField: 'imamMaghrib', muadzinField: 'muadzinMaghrib' },
    { key: 'isya', label: 'Isya', imamField: 'imamIsya', muadzinField: 'muadzinIsya' }
  ];

  // Modal / Form States
  let showJumatModal = $state(false);
  let editingJumat = $state(null);
  let newJumat = $state({ pekan: 'Pekan 1', date: '', topic: '', khotib: '', imam: '', muadzin: '', bilal: '' });

  let showDailyModal = $state(false);
  let editingDaily = $state(null);
  let newDaily = $state({ date: '', imamSubuh: '', muadzinSubuh: '', imamDzuhur: '', muadzinDzuhur: '', imamAshar: '', muadzinAshar: '', imamMaghrib: '', muadzinMaghrib: '', imamIsya: '', muadzinIsya: '' });

  let showAssetModal = $state(false);
  let newAsset = $state({ name: '', code: '', category: 'Elektronik', qty: 1, condition: 'Baik', location: 'Ruang Utama', valuation: 1000000 });

  let showOfficerModal = $state(false);
  let editingOfficer = $state(null);
  let newOfficer = $state({ name: '', role: 'Pengurus DMI', phone: '', status: 'Aktif' });

  let showAgendaModal = $state(false);
  let newAgenda = $state({ title: '', speaker: '', date: '', time: 'Ba\'da Maghrib', location: 'Ruang Utama Masjid' });

  function openJumatModal(jumat = null) {
    editingJumat = jumat;
    newJumat = jumat
      ? {
          pekan: jumat.pekan || 'Pekan 1',
          date: jumat.date || '',
          topic: jumat.topic || '',
          khotib: jumat.khotib || '',
          imam: jumat.imam || '',
          muadzin: jumat.muadzin || '',
          bilal: jumat.bilal || ''
        }
      : { pekan: 'Pekan 1', date: '', topic: '', khotib: '', imam: '', muadzin: '', bilal: '' };
    showJumatModal = true;
  }

  function handleSaveJumat() {
    if (!newJumat.date && !newJumat.khotib) return;
    if (onSaveJumat === DEFAULT_NOOP) {
      console.error('onSaveJumat tidak terhubung ke App.svelte! Coba refresh halaman (Ctrl+Shift+R).');
    }
    const ok = onSaveJumat({
      ...newJumat,
      id: editingJumat?.id || `jmt-${Date.now()}`
    });
    if (ok === false) return;
    showJumatModal = false;
    editingJumat = null;
  }

  function openDailyModal(schedule = null) {
    editingDaily = schedule;
    newDaily = schedule
      ? {
          date: schedule.date || '',
          imamSubuh: schedule.imamSubuh || '',
          muadzinSubuh: schedule.muadzinSubuh || '',
          imamDzuhur: schedule.imamDzuhur || '',
          muadzinDzuhur: schedule.muadzinDzuhur || '',
          imamAshar: schedule.imamAshar || '',
          muadzinAshar: schedule.muadzinAshar || '',
          imamMaghrib: schedule.imamMaghrib || '',
          muadzinMaghrib: schedule.muadzinMaghrib || '',
          imamIsya: schedule.imamIsya || '',
          muadzinIsya: schedule.muadzinIsya || ''
        }
      : { date: '', imamSubuh: '', muadzinSubuh: '', imamDzuhur: '', muadzinDzuhur: '', imamAshar: '', muadzinAshar: '', imamMaghrib: '', muadzinMaghrib: '', imamIsya: '', muadzinIsya: '' };
    showDailyModal = true;
  }

  function handleSaveDaily() {
    if (!newDaily.date) return;
    if (onSaveDailyOfficer === DEFAULT_NOOP) {
      console.error('onSaveDailyOfficer tidak terhubung ke App.svelte! Coba refresh halaman (Ctrl+Shift+R).');
    }
    const ok = onSaveDailyOfficer({
      ...newDaily,
      id: editingDaily?.id || `dly-${Date.now()}`
    });
    if (ok === false) return;
    showDailyModal = false;
    editingDaily = null;
  }

  function handleCreateAsset() {
    if (!newAsset.name) return;
    const ok = onAddAsset({
      ...newAsset,
      id: `ast-${Date.now()}`
    });
    if (ok === false) return;
    showAssetModal = false;
    newAsset = { name: '', code: '', category: 'Elektronik', qty: 1, condition: 'Baik', location: 'Ruang Utama', valuation: 1000000 };
  }

  function openOfficerModal(officer = null) {
    editingOfficer = officer;
    newOfficer = officer
      ? {
          name: officer.name || '',
          role: officer.role || '',
          phone: officer.phone || '',
          status: officer.status || 'Aktif'
        }
      : { name: '', role: 'Pengurus DMI', phone: '', status: 'Aktif' };
    showOfficerModal = true;
  }

  function handleSaveOfficer() {
    if (!newOfficer.name) return;
    const ok = onSaveOfficer({
      ...newOfficer,
      id: editingOfficer?.id || `ofc-${Date.now()}`
    });
    if (ok === false) return;
    showOfficerModal = false;
    editingOfficer = null;
    newOfficer = { name: '', role: 'Pengurus DMI', phone: '', status: 'Aktif' };
  }

  function handleCreateAgenda() {
    if (!newAgenda.title) return;
    const ok = onAddAgenda({
      ...newAgenda,
      id: `agn-${Date.now()}`
    });
    if (ok === false) return;
    showAgendaModal = false;
    newAgenda = { title: '', speaker: '', date: '', time: 'Ba\'da Maghrib', location: 'Ruang Utama Masjid' };
  }

  function formatRupiah(val) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);
  }
</script>

<div class="management-container">
  <!-- Page Header -->
  <div class="page-header">
    <div>
      <h2 class="page-title">Pengelolaan & Manajemen Masjid</h2>
      <p class="page-desc">Pengelolaan Petugas Jum'at, Inventaris Aset, Pengurus DMI & Agenda Kajian</p>
    </div>

    <!-- Sub-tab Selector -->
    <div class="subtab-bar">
      <button 
        class="subtab-btn {activeSubTab === 'jumat' ? 'active' : ''}" 
        onclick={() => (activeSubTab = 'jumat')}
      >
        <Calendar size={16} /> Petugas Jum'at
      </button>

      <button 
        class="subtab-btn {activeSubTab === 'daily' ? 'active' : ''}" 
        onclick={() => (activeSubTab = 'daily')}
      >
        <CalendarDays size={16} /> Imam & Muadzin
      </button>

      <button 
        class="subtab-btn {activeSubTab === 'assets' ? 'active' : ''}" 
        onclick={() => (activeSubTab = 'assets')}
      >
        <Building size={16} /> Inventaris Aset
      </button>

      <button 
        class="subtab-btn {activeSubTab === 'officers' ? 'active' : ''}" 
        onclick={() => (activeSubTab = 'officers')}
      >
        <Users size={16} /> Pengurus DMI
      </button>

      <button 
        class="subtab-btn {activeSubTab === 'agenda' ? 'active' : ''}" 
        onclick={() => (activeSubTab = 'agenda')}
      >
        <BookOpen size={16} /> Agenda & Kajian
      </button>
    </div>
  </div>

  <!-- SubTab 1: Jadwal Petugas Jum'at -->
  {#if activeSubTab === 'jumat'}
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Jadwal Khutbah & Petugas Sholat Jum'at</h3>
          <span class="sub-text">Kelola Petugas Khotib, Imam, Muadzin & Bilal per Pekan</span>
        </div>
        <button class="btn btn-emerald" onclick={() => openJumatModal()}>
          <PlusCircle size={16} /> + Tambah Jadwal Jum'at
        </button>
      </div>

      {#if jumatSchedule.length === 0}
        <div class="empty-state">
          <div class="empty-icon"><Calendar size={36} /></div>
          <p>Belum ada jadwal Petugas Jum'at.</p>
          <p class="empty-sub">Klik <strong>"+ Tambah Jadwal Jum'at"</strong> untuk membuat jadwal pertama (Khotib, Imam, Muadzin, Bilal per pekan).</p>
        </div>
      {:else}
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Pekan</th>
                <th>Tanggal</th>
                <th>Tema Khutbah</th>
                <th>Khotib</th>
                <th>Imam</th>
                <th>Muadzin</th>
                <th>Bilal</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {#each jumatSchedule as jumat, i}
                <tr>
                  <td>{i + 1}</td>
                  <td><span class="pekan-pill">{jumat.pekan || '-'}</span></td>
                  <td class="jumat-date-cell">{jumat.date}</td>
                  <td class="topic-cell">{jumat.topic ? `"${jumat.topic}"` : '-'}</td>
                  <td class="font-bold">{jumat.khotib || '-'}</td>
                  <td>{jumat.imam || '-'}</td>
                  <td>{jumat.muadzin || '-'}</td>
                  <td>{jumat.bilal || '-'}</td>
                  <td class="text-center actions-cell">
                    <button class="btn-action edit" onclick={() => openJumatModal(jumat)} title="Edit Jadwal (Update)">
                      <Edit size={15} />
                    </button>
                    <button class="btn-action delete" onclick={() => onDeleteJumat(jumat.id)} title="Hapus Jadwal (Delete)">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </div>
  {/if}

  <!-- SubTab 2: Jadwal Imam & Muadzin Harian -->
  {#if activeSubTab === 'daily'}
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Jadwal Imam & Muadzin Harian</h3>
          <span class="sub-text">Petugas Imam & Muadzin untuk Sholat Subuh s/d Isya per Tanggal</span>
        </div>
        <button class="btn btn-emerald" onclick={() => openDailyModal()}>
          <PlusCircle size={16} /> + Tambah Jadwal Harian
        </button>
      </div>

      {#if dailyOfficers.length === 0}
        <div class="empty-state">
          <div class="empty-icon"><CalendarDays size={36} /></div>
          <p>Belum ada jadwal Imam & Muadzin harian.</p>
          <p class="empty-sub">Klik <strong>"+ Tambah Jadwal Harian"</strong> untuk membuat jadwal Imam & Muadzin Subuh s/d Isya.</p>
        </div>
      {:else}
        <div class="table-wrapper">
          <table class="data-table daily-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Tanggal</th>
                {#each PRAYER_LIST as p}
                  <th class="prayer-head">{p.label}</th>
                {/each}
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {#each dailyOfficers as dly, i}
                <tr>
                  <td>{i + 1}</td>
                  <td class="daily-date-cell">{dly.date}</td>
                  {#each PRAYER_LIST as p}
                    <td class="prayer-cell">
                      <div class="officer-line"><span class="p-role">Imam</span><span>{dly[p.imamField] || '-'}</span></div>
                      <div class="officer-line"><span class="p-role">Muadzin</span><span>{dly[p.muadzinField] || '-'}</span></div>
                    </td>
                  {/each}
                  <td class="text-center actions-cell">
                    <button class="btn-action edit" onclick={() => openDailyModal(dly)} title="Edit Jadwal (Update)">
                      <Edit size={15} />
                    </button>
                    <button class="btn-action delete" onclick={() => onDeleteDailyOfficer(dly.id)} title="Hapus Jadwal (Delete)">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </div>
  {/if}

  <!-- SubTab 3: Inventaris Aset -->
  {#if activeSubTab === 'assets'}
    <div class="card">
      <div class="card-header">
        <div>
          <h3>Inventaris Aset & Barang Masjid</h3>
          <span class="sub-text">Total Nilai Estimasi Aset: {formatRupiah(assets.reduce((sum, a) => sum + Number(a.valuation || 0), 0))}</span>
        </div>
        <button class="btn btn-emerald" onclick={() => (showAssetModal = true)}>
          <PlusCircle size={16} /> + Tambah Aset Baru
        </button>
      </div>

      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode Aset</th>
              <th>Nama Barang</th>
              <th>Kategori</th>
              <th>Jumlah</th>
              <th>Lokasi Simpan</th>
              <th>Kondisi</th>
              <th>Nilai Estimasi</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {#each assets as ast}
              <tr>
                <td><span class="code-pill">{ast.code}</span></td>
                <td class="font-bold">{ast.name}</td>
                <td>{ast.category}</td>
                <td>{ast.qty} unit</td>
                <td>{ast.location}</td>
                <td>
                  <span class="cond-pill {ast.condition === 'Baik' ? 'good' : 'warning'}">
                    {ast.condition}
                  </span>
                </td>
                <td class="font-mono">{formatRupiah(ast.valuation)}</td>
                <td class="text-center">
                  <button class="btn-del" onclick={() => onDeleteAsset(ast.id)}><Trash2 size={16} /></button>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  {/if}

  <!-- SubTab 4: Pengurus DMI -->
  {#if activeSubTab === 'officers'}
    <div class="card">
      <div class="card-header">
        <h3>Daftar Pengurus & Takmir Masjid (DMI / BKM)</h3>
        <button class="btn btn-emerald" onclick={() => openOfficerModal(null)}>
          <PlusCircle size={16} /> + Tambah Pengurus
        </button>
      </div>

      <div class="officers-grid">
        {#each officers as ofc}
          <div class="officer-card">
            <div class="avatar-box">
              <Users size={24} />
            </div>
            <div class="officer-details">
              <h4 class="ofc-name">{ofc.name}</h4>
              <span class="ofc-role">{ofc.role || 'Belum ada jabatan'}</span>
              {#if ofc.phone}
                <span class="ofc-phone"><Phone size={14} /> {ofc.phone}</span>
              {/if}
              {#if ofc.status}
                <span class="ofc-status">{ofc.status}</span>
              {/if}
            </div>
            <div class="officer-actions">
              <button class="btn-sm btn-outline" onclick={() => openOfficerModal(ofc)} title="Edit pengurus">
                <Edit size={14} />
              </button>
              <button class="btn-sm btn-danger" onclick={() => onDeleteOfficer(ofc.id)} title="Hapus pengurus">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        {/each}
      </div>
      {#if officers.length === 0}
        <p class="empty-hint">Belum ada data pengurus. Klik “+ Tambah Pengurus” untuk menambah.</p>
      {/if}
    </div>
  {/if}

  <!-- SubTab 5: Agenda & Kajian -->
  {#if activeSubTab === 'agenda'}
    <div class="card">
      <div class="card-header">
        <h3>Agenda Kegiatan & Jadwal Kajian</h3>
        <button class="btn btn-emerald" onclick={() => (showAgendaModal = true)}>
          <PlusCircle size={16} /> + Tambah Agenda
        </button>
      </div>

      <div class="agenda-list">
        {#each agenda as agn}
          <div class="agenda-item">
            <div class="agenda-date-box">
              <span class="agn-date">{agn.date}</span>
              <span class="agn-time">{agn.time}</span>
            </div>
            <div class="agenda-content">
              <h4 class="agn-title">{agn.title}</h4>
              <span class="agn-speaker">Narasumber: <strong>{agn.speaker}</strong></span>
              <span class="agn-loc">Lokasi: {agn.location}</span>
            </div>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Modal Jadwal Imam & Muadzin Harian (Tambah / Edit) -->
  {#if showDailyModal}
    <div class="modal-overlay">
      <div class="modal-card modal-card-wide" use:draggable>
        <div class="modal-header">
          <div class="title-with-icon">
            <h3>{editingDaily ? 'Edit' : 'Tambah'} Jadwal Imam & Muadzin Harian</h3>
            <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan untuk memindahkan"><Move size={12} /> Geser</span>
          </div>
          <button type="button" class="btn-close" onclick={() => (showDailyModal = false)} aria-label="Tutup Modal"><X size={18} /></button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Tanggal (Sholat Harian)</label>
            <input type="date" bind:value={newDaily.date} />
          </div>
          <div class="prayer-grid">
            {#each PRAYER_LIST as p}
              <div class="prayer-form-group">
                <label class="prayer-form-label">{p.label}</label>
                <input type="text" bind:value={newDaily[p.imamField]} placeholder="Nama Imam" />
                <input type="text" bind:value={newDaily[p.muadzinField]} placeholder="Nama Muadzin" />
              </div>
            {/each}
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick={() => (showDailyModal = false)}>Batal</button>
          <button class="btn btn-emerald" onclick={handleSaveDaily}>
            {editingDaily ? 'Simpan Perubahan' : 'Simpan Jadwal'}
          </button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Modal Jadwal Jum'at (Tambah / Edit) -->
  {#if showJumatModal}
    <div class="modal-overlay">
      <div class="modal-card" use:draggable>
        <div class="modal-header">
          <div class="title-with-icon">
            <h3>{editingJumat ? 'Edit' : 'Tambah'} Jadwal Petugas Jum'at</h3>
            <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan untuk memindahkan"><Move size={12} /> Geser</span>
          </div>
          <button type="button" class="btn-close" onclick={() => (showJumatModal = false)} aria-label="Tutup Modal"><X size={18} /></button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>Pekan</label>
              <select bind:value={newJumat.pekan}>
                <option value="Pekan 1">Pekan 1</option>
                <option value="Pekan 2">Pekan 2</option>
                <option value="Pekan 3">Pekan 3</option>
                <option value="Pekan 4">Pekan 4</option>
                <option value="Pekan 5">Pekan 5</option>
                <option value="Lainnya / Khusus">Lainnya / Khusus</option>
              </select>
            </div>
            <div class="form-group">
              <label>Tanggal Jum'at</label>
              <input type="date" bind:value={newJumat.date} placeholder="2026-09-25" />
            </div>
          </div>
          <div class="form-group">
            <label>Tema Khutbah Jum'at</label>
            <input type="text" bind:value={newJumat.topic} placeholder="Contoh: Menjaga Ukhuwah Islamiyah di Era Digital" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Khotib</label>
              <input type="text" bind:value={newJumat.khotib} placeholder="Nama Khotib" />
            </div>
            <div class="form-group">
              <label>Imam</label>
              <input type="text" bind:value={newJumat.imam} placeholder="Nama Imam" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Muadzin</label>
              <input type="text" bind:value={newJumat.muadzin} placeholder="Nama Muadzin" />
            </div>
            <div class="form-group">
              <label>Bilal</label>
              <input type="text" bind:value={newJumat.bilal} placeholder="Nama Bilal" />
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick={() => (showJumatModal = false)}>Batal</button>
          <button class="btn btn-emerald" onclick={handleSaveJumat}>
            {editingJumat ? 'Simpan Perubahan' : 'Simpan Jadwal'}
          </button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Modal Asset -->
  {#if showAssetModal}
    <div class="modal-overlay">
      <div class="modal-card" use:draggable>
        <div class="modal-header">
          <div class="title-with-icon">
            <h3>Tambah Inventaris Aset Baru</h3>
            <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan untuk memindahkan"><Move size={12} /> Geser</span>
          </div>
          <button type="button" class="btn-close" onclick={() => (showAssetModal = false)} aria-label="Tutup Modal"><X size={18} /></button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Nama Barang / Aset</label>
            <input type="text" bind:value={newAsset.name} placeholder="Contoh: Microfoon Wireless Shure" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Kode Aset</label>
              <input type="text" bind:value={newAsset.code} placeholder="AST-2026-020" />
            </div>
            <div class="form-group">
              <label>Kategori</label>
              <select bind:value={newAsset.category}>
                <option value="Elektronik">Elektronik</option>
                <option value="Perlengkapan Sholat">Perlengkapan Sholat</option>
                <option value="Mesin & Listrik">Mesin & Listrik</option>
                <option value="Bangunan & Furniture">Bangunan & Furniture</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Jumlah (Qty)</label>
              <input type="number" bind:value={newAsset.qty} min="1" />
            </div>
            <div class="form-group">
              <label>Kondisi</label>
              <select bind:value={newAsset.condition}>
                <option value="Baik">Baik</option>
                <option value="Perlu Perbaikan">Perlu Perbaikan</option>
                <option value="Rusak">Rusak</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Nilai Estimasi (Rp)</label>
            <input type="number" bind:value={newAsset.valuation} step="50000" />
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick={() => (showAssetModal = false)}>Batal</button>
          <button class="btn btn-emerald" onclick={handleCreateAsset}>Simpan Aset</button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Modal Officer -->
  {#if showOfficerModal}
    <div class="modal-overlay">
      <div class="modal-card" use:draggable>
        <div class="modal-header">
          <div class="title-with-icon">
            <h3>{editingOfficer ? 'Edit Pengurus DMI / Takmir' : 'Tambah Pengurus DMI / Takmir'}</h3>
            <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan untuk memindahkan"><Move size={12} /> Geser</span>
          </div>
          <button type="button" class="btn-close" onclick={() => { showOfficerModal = false; editingOfficer = null; }} aria-label="Tutup Modal"><X size={18} /></button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Nama Lengkap & Gelar</label>
            <input type="text" bind:value={newOfficer.name} placeholder="Ustadz / H. Nama Lengkap" />
          </div>
          <div class="form-group">
            <label>Jabatan</label>
            <input type="text" bind:value={newOfficer.role} placeholder="Contoh: Ketua DKM, Sekretaris, Bendahara, Marbot, Imam, Khotib" />
          </div>
          <div class="form-group">
            <label>Nomor Telepon / WhatsApp</label>
            <input type="text" bind:value={newOfficer.phone} placeholder="0812-xxxx-xxxx" />
          </div>
          <div class="form-group">
            <label>Status</label>
            <select bind:value={newOfficer.status}>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick={() => { showOfficerModal = false; editingOfficer = null; }}>Batal</button>
          <button class="btn btn-emerald" onclick={handleSaveOfficer}>{editingOfficer ? 'Simpan Perubahan' : 'Simpan Pengurus'}</button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Modal Agenda -->
  {#if showAgendaModal}
    <div class="modal-overlay">
      <div class="modal-card" use:draggable>
        <div class="modal-header">
          <div class="title-with-icon">
            <h3>Tambah Agenda / Kajian Masjid</h3>
            <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan untuk memindahkan"><Move size={12} /> Geser</span>
          </div>
          <button type="button" class="btn-close" onclick={() => (showAgendaModal = false)} aria-label="Tutup Modal"><X size={18} /></button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Judul Kajian / Kegiatan</label>
            <input type="text" bind:value={newAgenda.title} placeholder="Kajian Rutin Kitab..." />
          </div>
          <div class="form-group">
            <label>Penceramah / Ustadz</label>
            <input type="text" bind:value={newAgenda.speaker} placeholder="KH. Dr. Muhammad Syarif" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Tanggal</label>
              <input type="date" bind:value={newAgenda.date} />
            </div>
            <div class="form-group">
              <label>Waktu</label>
              <input type="text" bind:value={newAgenda.time} placeholder="18:30 WIB (Ba'da Maghrib)" />
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick={() => (showAgendaModal = false)}>Batal</button>
          <button class="btn btn-emerald" onclick={handleCreateAgenda}>Simpan Agenda</button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .management-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .page-title {
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--text-heading);
    margin: 0;
  }

  .page-desc {
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .subtab-bar {
    display: flex;
    gap: 8px;
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    padding: 4px;
    border-radius: 10px;
    flex-wrap: wrap;
  }

  .subtab-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
  }

  .subtab-btn.active {
    background: #059669;
    color: white;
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

  .card-header h3 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .sub-text {
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .table-wrapper {
    overflow-x: auto;
    width: 100%;
  }

  .text-center { text-align: center; }
  .font-bold { font-weight: 700; }

  .pekan-pill {
    font-size: 0.72rem;
    font-weight: 700;
    background: rgba(217, 119, 6, 0.12);
    color: var(--gold-accent);
    padding: 3px 10px;
    border-radius: 20px;
    white-space: nowrap;
  }

  .jumat-date-cell {
    white-space: nowrap;
    font-weight: 600;
    color: var(--emerald-accent);
  }

  .topic-cell {
    max-width: 260px;
    color: var(--text-muted);
    font-style: italic;
  }

  .actions-cell {
    white-space: nowrap;
  }

  .btn-action {
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
  }

  .btn-action.edit { color: var(--emerald-accent); }
  .btn-action.edit:hover { background: rgba(16, 185, 129, 0.12); }
  .btn-action.delete { color: #ef4444; }
  .btn-action.delete:hover { background: rgba(239, 68, 68, 0.12); }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 40px 16px;
    text-align: center;
    color: var(--text-muted);
    border: 1px dashed var(--border-color);
    border-radius: 12px;
    background: var(--bg-hover);
  }

  .empty-icon { color: var(--emerald-accent); opacity: 0.6; }
  .empty-state p { font-size: 0.9rem; }
  .empty-sub { font-size: 0.8rem !important; }

  /* ===== Jadwal Imam & Muadzin Harian ===== */
  .daily-date-cell {
    white-space: nowrap;
    font-weight: 600;
    color: var(--emerald-accent);
  }

  .prayer-head {
    text-align: center;
  }

  .prayer-cell {
    min-width: 140px;
  }

  .officer-line {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
    color: var(--text-heading);
    white-space: nowrap;
  }

  .officer-line + .officer-line {
    margin-top: 3px;
  }

  .p-role {
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--emerald-accent);
    background: rgba(16, 185, 129, 0.1);
    padding: 1px 6px;
    border-radius: 4px;
    letter-spacing: 0.3px;
  }

  .modal-card-wide {
    width: 620px;
  }

  .prayer-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .prayer-form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    border-radius: 10px;
    padding: 12px;
  }

  .prayer-form-label {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--emerald-accent);
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }

  .prayer-form-group input {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 0.88rem;
  }

  .prayer-form-group input::placeholder {
    color: var(--text-muted);
    opacity: 0.7;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.88rem;
    text-align: left;
  }

  .data-table th {
    background: var(--bg-hover);
    padding: 10px 12px;
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    border-bottom: 1px solid var(--border-color);
  }

  .data-table td {
    padding: 12px;
    border-bottom: 1px solid var(--border-color);
  }

  .code-pill {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    background: var(--bg-hover);
    padding: 3px 6px;
    border-radius: 4px;
  }

  .cond-pill {
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 0.72rem;
    font-weight: 700;
  }

  .cond-pill.good { background: rgba(16, 185, 129, 0.15); color: #10b981; }
  .cond-pill.warning { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }

  .officers-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 16px;
  }

  .officer-card {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .avatar-box {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: linear-gradient(135deg, #059669, #047857);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ofc-name {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .ofc-role {
    font-size: 0.78rem;
    color: var(--emerald-accent);
    font-weight: 600;
  }

  .ofc-phone {
    font-size: 0.75rem;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .ofc-status {
    font-size: 0.7rem;
    color: var(--text-muted);
  }

  .officer-details {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
    min-width: 0;
  }

  .officer-actions {
    display: flex;
    gap: 6px;
    align-self: flex-start;
  }

  .btn-sm {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 6px;
    border-radius: 8px;
    border: 1px solid var(--border-color);
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
  }

  .btn-sm:hover {
    background: var(--card-bg);
    color: var(--text-heading);
  }

  .btn-danger {
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.3);
  }

  .btn-danger:hover {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
  }

  .empty-hint {
    margin: 14px 0 0;
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .agenda-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .agenda-item {
    display: flex;
    gap: 16px;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    border-radius: 10px;
    padding: 14px 18px;
  }

  .agenda-date-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    padding: 8px 14px;
    border-radius: 8px;
    min-width: 130px;
  }

  .agn-date { font-weight: 700; color: var(--emerald-accent); font-size: 0.88rem; }
  .agn-time { font-size: 0.75rem; color: var(--text-muted); }

  .agn-title { margin: 0 0 4px 0; font-size: 1rem; color: var(--text-heading); }
  .agn-speaker, .agn-loc { display: block; font-size: 0.8rem; color: var(--text-muted); }

  .btn-emerald { background: #059669; color: white; border: none; padding: 8px 14px; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px; }
  .btn-outline { background: transparent; border: 1px solid var(--border-color); color: var(--text-heading); padding: 8px 14px; border-radius: 8px; font-weight: 600; cursor: pointer; }
  .btn-del { background: transparent; border: none; color: #ef4444; cursor: pointer; }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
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
    width: 480px;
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
    padding: 14px 18px;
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
    font-size: 1rem;
    font-weight: 700;
    color: var(--text-heading);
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
    padding: 16px 18px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    overflow-y: auto;
    flex: 1 1 auto;
    min-height: 0;
  }

  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group label { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); }
  .form-group input, .form-group select {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 0.88rem;
  }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 12px 18px;
    border-top: 1px solid var(--border-color);
    background: var(--bg-hover);
    flex-shrink: 0;
    position: sticky;
    bottom: 0;
    z-index: 10;
  }
</style>
