<script>
  import { X, PlusCircle, Save, Coins, AlertCircle, TrendingDown, TrendingUp, ShieldAlert, Move } from '@lucide/svelte';
  import { FINANCE_CATEGORIES, CASH_ACCOUNTS } from '../types.js';
  import { draggable } from '../draggable.js';

  let { 
    initialData = null, 
    transactions = [],
    onSave = () => {}, 
    onClose = () => {} 
  } = $props();

  let isEditMode = $derived(!!initialData);

  let type = $state('infaq_masuk');
  let category = $state('infaq_jumat');
  let account = $state('kas_utama');
  let amount = $state(100000);
  let title = $state('');
  let notes = $state('');
  let recordedBy = $state('Pengurus');
  let date = $state(new Date().toISOString().slice(0, 10));

  let errorMessage = $state('');

  // Calculate available balance for selected account
  let availableAccountBalance = $derived(() => {
    const accTx = transactions.filter((t) => t.account === account && (!initialData || t.id !== initialData.id));
    const income = accTx.filter((t) => t.type === 'infaq_masuk').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const expense = accTx.filter((t) => t.type === 'pengeluaran').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    return Math.max(0, income - expense);
  });

  // Sync form state when initialData changes for editing
  $effect(() => {
    if (initialData) {
      type = initialData.type || 'infaq_masuk';
      category = initialData.category || 'infaq_jumat';
      account = initialData.account || 'kas_utama';
      amount = initialData.amount || 0;
      title = initialData.title || '';
      notes = initialData.notes || '';
      recordedBy = initialData.recordedBy || 'Pengurus';
      date = initialData.date || new Date().toISOString().slice(0, 10);
    } else {
      type = 'infaq_masuk';
      category = 'infaq_jumat';
      account = 'kas_utama';
      amount = 100000;
      title = '';
      notes = '';
      recordedBy = 'Pengurus';
      date = new Date().toISOString().slice(0, 10);
    }
  });

  let availableCategories = $derived(
    FINANCE_CATEGORIES.filter((c) => c.type === type)
  );

  function getAccountName(accId) {
    const found = CASH_ACCOUNTS.find((a) => a.id === accId);
    return found ? found.name : 'Kas Masjid';
  }

  function handleSubmit(e) {
    if (e) e.preventDefault();

    let finalTitle = title.trim();
    if (!finalTitle) {
      finalTitle = type === 'infaq_masuk' ? 'Infaq Kotak Kas Masjid' : 'Pengeluaran Operasional Masjid';
    }

    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      errorMessage = 'Harap masukkan nominal transaksi lebih dari 0 Rp!';
      return;
    }

    // ALGORITHM RULE: Expense cannot exceed available cash balance!
    if (type === 'pengeluaran') {
      const currentAvailable = availableAccountBalance();
      if (parsedAmount > currentAvailable) {
        errorMessage = `⚠️ Transaksi Ditolak! Nominal pengeluaran (${formatDisplayRupiah(parsedAmount)}) melebihi sisa saldo kas yang tersedia (${formatDisplayRupiah(currentAvailable)}) pada ${getAccountName(account)}.`;
        return;
      }
    }

    errorMessage = '';

    onSave({
      id: initialData?.id || `tx-${Date.now()}`,
      date: date || new Date().toISOString().slice(0, 10),
      type,
      category,
      account,
      amount: parsedAmount,
      title: finalTitle,
      notes: notes.trim(),
      recordedBy: recordedBy.trim() || 'Pengurus'
    });

    onClose();
  }

  function formatDisplayRupiah(val) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);
  }
</script>

<div class="modal-overlay">
  <div class="modal-card" use:draggable>
    <div class="modal-header">
      <div class="title-with-icon">
        <Coins size={20} class="text-emerald" />
        <h3>{isEditMode ? 'Edit Transaksi Kas Masjid' : 'Catat Transaksi Kas Masjid Baru'}</h3>
        <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan judul untuk memindahkan"><Move size={12} /> Geser Pop-Up</span>
      </div>
      <button type="button" class="btn-close" onclick={onClose} aria-label="Tutup Modal"><X size={20} /></button>
    </div>

    <form onsubmit={handleSubmit} class="modal-form">
      <div class="modal-body">
        {#if errorMessage}
          <div class="error-banner">
            <ShieldAlert size={20} class="flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        {/if}

        <!-- Type Toggle -->
        <div class="type-toggle-row">
          <button 
            type="button"
            class="toggle-btn {type === 'infaq_masuk' ? 'active-income' : ''}" 
            onclick={() => { type = 'infaq_masuk'; category = 'infaq_jumat'; errorMessage = ''; }}
          >
            Pemasukan / Infaq Kas (+ Rp)
          </button>
          <button 
            type="button"
            class="toggle-btn {type === 'pengeluaran' ? 'active-expense' : ''}" 
            onclick={() => { type = 'pengeluaran'; category = 'operasional'; errorMessage = ''; }}
          >
            Pengeluaran Operasional (- Rp)
          </button>
        </div>

        <!-- Live Subtraction Indicator & Available Balance Badge -->
        <div class="subtraction-indicator {type}">
          {#if type === 'pengeluaran'}
            <TrendingDown size={18} />
            <div>
              <span>🔴 <strong>MENGURANGI SALDO KAS</strong>: Memotong sisa kas pada <strong>{getAccountName(account)}</strong>.</span>
              <div class="available-badge">
                Sisa Saldo Kas Tersedia Saat Ini: <strong>{formatDisplayRupiah(availableAccountBalance())}</strong>
              </div>
            </div>
          {:else}
            <TrendingUp size={18} />
            <div>
              <span>🟢 <strong>MENAMBAH SALDO KAS</strong>: Menambah saldo kas pada <strong>{getAccountName(account)}</strong>.</span>
              <div class="available-badge-green">
                Saldo Kas Saat Ini: <strong>{formatDisplayRupiah(availableAccountBalance())}</strong>
              </div>
            </div>
          {/if}
        </div>

        <div class="form-group">
          <label for="tx-title">Judul Transaksi / Keperluan</label>
          <input 
            id="tx-title"
            type="text" 
            bind:value={title} 
            placeholder={type === 'infaq_masuk' ? 'Contoh: Infaq Kotak Amal Jum\'at' : 'Contoh: Pembayaran Tagihan Air PDAM'} 
          />
        </div>

        <!-- Free Number Input without step locks + Preset buttons -->
        <div class="form-row">
          <div class="form-group">
            <label for="tx-amount">Nominal Rp (Bebas Ketik Text/Angka)</label>
            <input 
              id="tx-amount" 
              type="number" 
              step="any"
              min="0"
              bind:value={amount} 
              placeholder="100000"
              class="amount-input"
              required 
            />
            <span class="rupiah-preview">Terbilang: {formatDisplayRupiah(amount)}</span>
          </div>
          <div class="form-group">
            <label for="tx-date">Tanggal Transaksi</label>
            <input id="tx-date" type="date" bind:value={date} required />
          </div>
        </div>

        <!-- Quick Amount Presets -->
        <div class="presets-row">
          <span class="preset-label">Tombol Cepat Nominal:</span>
          <button type="button" class="preset-btn" onclick={() => (amount = 50000)}>50 Ribu</button>
          <button type="button" class="preset-btn" onclick={() => (amount = 100000)}>100 Ribu</button>
          <button type="button" class="preset-btn" onclick={() => (amount = 500000)}>500 Ribu</button>
          <button type="button" class="preset-btn" onclick={() => (amount = 1000000)}>1 Juta</button>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="tx-account">Rekening Kas Yang Dipotong/Ditambah</label>
            <select id="tx-account" bind:value={account}>
              {#each CASH_ACCOUNTS as acc}
                <option value={acc.id}>{acc.name}</option>
              {/each}
            </select>
          </div>
          <div class="form-group">
            <label for="tx-category">Kategori Transaksi</label>
            <select id="tx-category" bind:value={category}>
              {#each availableCategories as cat}
                <option value={cat.id}>{cat.name}</option>
              {/each}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="tx-notes">Keterangan Tambahan / Catatan</label>
          <input id="tx-notes" type="text" bind:value={notes} placeholder="Catatan kwitansi / bukti pengeluaran..." />
        </div>

        <div class="form-group">
          <label for="tx-recordedBy">Pencatat / Pengurus Bertanggung Jawab</label>
          <input id="tx-recordedBy" type="text" bind:value={recordedBy} />
        </div>
      </div>

      <div class="modal-footer">
        <button type="button" class="btn btn-outline" onclick={onClose}>Batal</button>
        <button type="submit" class="btn {type === 'infaq_masuk' ? 'btn-emerald' : 'btn-red'}">
          {#if isEditMode}
            <Save size={16} /> Simpan Perubahan Edit
          {:else}
            <PlusCircle size={16} /> {type === 'pengeluaran' ? 'Kurangi Kas (- Rp)' : 'Tambah Kas (+ Rp)'}
          {/if}
        </button>
      </div>
    </form>
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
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
    width: 560px;
    max-width: 100%;
    max-height: calc(100vh - 24px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    min-height: 0;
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

  .modal-form {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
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

  .error-banner {
    background: rgba(239, 68, 68, 0.2);
    border: 1.5px solid #ef4444;
    color: #ef4444;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 0.82rem;
    font-weight: 700;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    line-height: 1.4;
  }

  .type-toggle-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: var(--bg-hover);
    padding: 4px;
    border-radius: 10px;
  }

  .toggle-btn {
    padding: 9px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
  }

  .active-income {
    background: #059669;
    color: white;
  }

  .active-expense {
    background: #dc2626;
    color: white;
  }

  .subtraction-indicator {
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 0.78rem;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    line-height: 1.4;
  }

  .subtraction-indicator.infaq_masuk {
    background: rgba(16, 185, 129, 0.15);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #10b981;
  }

  .subtraction-indicator.pengeluaran {
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #ef4444;
  }

  .available-badge {
    margin-top: 2px;
    font-size: 0.75rem;
    color: var(--text-heading);
  }

  .available-badge-green {
    margin-top: 2px;
    font-size: 0.75rem;
    color: var(--text-heading);
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .form-group label {
    font-size: 0.78rem;
    color: var(--text-muted);
    font-weight: 600;
  }

  .form-group input, .form-group select {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 0.85rem;
  }

  .amount-input {
    font-family: var(--font-mono);
    font-weight: 700;
    font-size: 1rem !important;
  }

  .rupiah-preview {
    font-size: 0.72rem;
    color: var(--emerald-accent);
    font-weight: 600;
  }

  .presets-row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .preset-label {
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .preset-btn {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 600;
    cursor: pointer;
  }

  .preset-btn:hover {
    background: var(--border-color);
  }

  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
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
  }

  .btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 8px;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
    border: none;
  }

  .btn-outline { background: transparent; border: 1px solid var(--border-color); color: var(--text-heading); }
  .btn-emerald { background: #059669; color: white; }
  .btn-red { background: #dc2626; color: white; }
</style>
