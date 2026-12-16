<script>
  import { 
    Wallet, 
    TrendingUp, 
    TrendingDown, 
    PlusCircle, 
    Search, 
    Filter, 
    Download, 
    Printer, 
    Trash2, 
    Edit,
    Coins,
    BookOpenText
  } from '@lucide/svelte';
  import { FINANCE_CATEGORIES, CASH_ACCOUNTS } from '../types.js';

  let { 
    transactions = [], 
    mosqueName = 'Masjid',
    onAddTransaction = () => {}, 
    onEditTransaction = () => {},
    onDeleteTransaction = () => {} 
  } = $props();

  let searchQuery = $state('');
  let selectedTypeFilter = $state('all');
  let selectedAccountFilter = $state('all');
  let selectedCategoryFilter = $state('all');

  function formatRupiah(val) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val || 0);
  }

  // Filtered transactions list
  let filteredTransactions = $derived(
    transactions.filter((t) => {
      const matchSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.recordedBy && t.recordedBy.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchType = selectedTypeFilter === 'all' || t.type === selectedTypeFilter;
      const matchAccount = selectedAccountFilter === 'all' || t.account === selectedAccountFilter;
      const matchCategory = selectedCategoryFilter === 'all' || t.category === selectedCategoryFilter;

      return matchSearch && matchType && matchAccount && matchCategory;
    })
  );

  // Compute Running Balance (Saldo Akhir Berjalan) for each transaction chronologically
  let transactionsWithRunningBalance = $derived(() => {
    // Sort transactions by date ascending (oldest first) to compute cumulative running balance
    const sortedAsc = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date) || a.id.localeCompare(b.id));
    
    let running = 0;
    const balanceMap = new Map();
    
    sortedAsc.forEach((tx) => {
      if (tx.type === 'infaq_masuk') {
        running += Number(tx.amount || 0);
      } else {
        running -= Number(tx.amount || 0);
      }
      balanceMap.set(tx.id, running);
    });

    return filteredTransactions.map((tx) => ({
      ...tx,
      runningBalance: balanceMap.get(tx.id) || 0
    }));
  });

  // Financial Account Balances
  let accountTotals = $derived(
    CASH_ACCOUNTS.map((acc) => {
      const accTx = transactions.filter((t) => t.account === acc.id);
      const income = accTx.filter((t) => t.type === 'infaq_masuk').reduce((sum, t) => sum + Number(t.amount), 0);
      const expense = accTx.filter((t) => t.type === 'pengeluaran').reduce((sum, t) => sum + Number(t.amount), 0);
      return {
        ...acc,
        income,
        expense,
        balance: income - expense
      };
    })
  );

  let grandTotalIncome = $derived(
    transactions.filter((t) => t.type === 'infaq_masuk').reduce((sum, t) => sum + Number(t.amount), 0)
  );

  let grandTotalExpense = $derived(
    transactions.filter((t) => t.type === 'pengeluaran').reduce((sum, t) => sum + Number(t.amount), 0)
  );

  let grandNetBalance = $derived(grandTotalIncome - grandTotalExpense);

  // Category breakdown
  let categoryBreakdown = $derived(
    FINANCE_CATEGORIES.map((cat) => {
      const catTx = transactions.filter((t) => t.category === cat.id);
      const total = catTx.reduce((sum, t) => sum + Number(t.amount), 0);
      return { ...cat, total, count: catTx.length };
    }).filter((cat) => cat.total > 0)
  );

  function exportCSV() {
    let csvContent = 'data:text/csv;charset=utf-8,ID,Tanggal,Jenis,Rekening Kas,Kategori,Judul,Keterangan,Nominal,Saldo Akhir,Pencatat\n';
    const list = transactionsWithRunningBalance();
    list.forEach((t) => {
      csvContent += `"${t.id}","${t.date}","${t.type}","${t.account}","${t.category}","${t.title.replace(/"/g, '""')}","${(t.notes || '').replace(/"/g, '""')}","${t.amount}","${t.runningBalance}","${t.recordedBy}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Buku_Kas_${(mosqueName || 'Masjid').replace(/[^a-zA-Z0-9]+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handlePrint() {
    window.print();
  }
</script>

<div class="finance-container">
  <!-- Header Title & Quick Action -->
  <div class="page-header">
    <div>
      <h2 class="page-title">Akuntansi & Keuangan Kas {mosqueName}</h2>
      <p class="page-desc">Riwayat Pemasukan Infaq, Pengeluaran & Saldo Akhir Berjalan (Buku Kas Umum)</p>
    </div>
    <div class="header-btns">
      <button class="btn btn-outline" onclick={exportCSV}>
        <Download size={15} /> Export CSV Buku Kas
      </button>
      <button class="btn btn-outline" onclick={handlePrint}>
        <Printer size={15} /> Cetak Laporan
      </button>
      <button class="btn btn-emerald" onclick={onAddTransaction}>
        <PlusCircle size={16} /> + Catat Transaksi Baru
      </button>
    </div>
  </div>

  <!-- Account Balance Cards -->
  <div class="accounts-grid">
    <div class="account-card main-balance">
      <span class="acc-label">TOTAL NETO SALDO KAS MASJID</span>
      <h3 class="acc-balance">{formatRupiah(grandNetBalance)}</h3>
      <div class="acc-meta">
        <span class="meta-income">Total Pemasukan: +{formatRupiah(grandTotalIncome)}</span>
        <span class="meta-expense">Total Pengeluaran: -{formatRupiah(grandTotalExpense)}</span>
      </div>
    </div>

    {#each accountTotals as acc}
      <div class="account-card" style="border-top: 4px solid {acc.color};">
        <span class="acc-label">{acc.name}</span>
        <h4 class="acc-balance-sm">{formatRupiah(acc.balance)}</h4>
        <div class="acc-mini-details">
          <span>Masuk: +{formatRupiah(acc.income)}</span>
          <span>Keluar: -{formatRupiah(acc.expense)}</span>
        </div>
      </div>
    {/each}
  </div>

  <!-- Search & Filter Controls -->
  <div class="card filter-card">
    <div class="filter-row">
      <div class="search-box">
        <Search size={16} class="search-icon" />
        <input 
          type="text" 
          placeholder="Cari transaksi (contoh: Kotak Jumat, PLN, Karpet)..." 
          bind:value={searchQuery}
        />
      </div>

      <div class="filter-selects">
        <select bind:value={selectedTypeFilter}>
          <option value="all">Semua Jenis Kas</option>
          <option value="infaq_masuk">Pemasukan (Infaq/Donasi)</option>
          <option value="pengeluaran">Pengeluaran (Operasional)</option>
        </select>

        <select bind:value={selectedAccountFilter}>
          <option value="all">Semua Rekening Kas</option>
          {#each CASH_ACCOUNTS as acc}
            <option value={acc.id}>{acc.name}</option>
          {/each}
        </select>

        <select bind:value={selectedCategoryFilter}>
          <option value="all">Semua Kategori</option>
          {#each FINANCE_CATEGORIES as cat}
            <option value={cat.id}>{cat.name}</option>
          {/each}
        </select>
      </div>
    </div>
  </div>

  <!-- Main Content Grid: Transactions Table & Category Breakdown -->
  <div class="content-grid">
    <!-- Transactions Table with Running Balance (Saldo Akhir) -->
    <div class="card table-card">
      <div class="card-header">
        <div class="title-with-icon">
          <BookOpenText size={18} class="text-emerald" />
          <h3>Daftar Transaksi & Saldo Akhir Berjalan ({filteredTransactions.length})</h3>
        </div>
        <span class="summary-text">
          Saldo Neto Terfilter: <strong class="text-emerald">{formatRupiah(filteredTransactions.reduce((s, t) => s + (t.type === 'infaq_masuk' ? Number(t.amount) : -Number(t.amount)), 0))}</strong>
        </span>
      </div>

      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Deskripsi & Keterangan</th>
              <th>Jenis</th>
              <th>Rekening Kas</th>
              <th>Nominal (+ / -)</th>
              <th class="text-emerald-head">Saldo Akhir Kas</th>
              <th>Pencatat</th>
              <th class="text-center">Aksi CRUD</th>
            </tr>
          </thead>
          <tbody>
            {#if filteredTransactions.length === 0}
              <tr>
                <td colspan="8" class="empty-state">
                  <div class="empty-box">
                    <Coins size={36} class="text-emerald" />
                    <p>Belum ada catatan transaksi kas.</p>
                    <button class="btn btn-emerald btn-sm" onclick={onAddTransaction}>
                      + Catat Transaksi Baru Sekarang
                    </button>
                  </div>
                </td>
              </tr>
            {:else}
              {#each transactionsWithRunningBalance() as tx}
                <tr>
                  <td class="date-col">{tx.date}</td>
                  <td class="desc-col">
                    <div class="desc-title">{tx.title}</div>
                    {#if tx.notes}
                      <div class="desc-notes">{tx.notes}</div>
                    {/if}
                  </td>
                  <td>
                    <span class="pill {tx.type}">
                      {tx.type === 'infaq_masuk' ? 'Pemasukan' : 'Pengeluaran'}
                    </span>
                  </td>
                  <td>
                    <span class="acc-tag">{tx.account ? tx.account.replace('_', ' ').toUpperCase() : 'KAS UTAMA'}</span>
                  </td>
                  <td class="amount-col {tx.type === 'infaq_masuk' ? 'income' : 'expense'}">
                    {tx.type === 'infaq_masuk' ? '+' : '-'}{formatRupiah(tx.amount)}
                  </td>
                  <!-- Saldo Akhir Running Balance Column -->
                  <td class="running-balance-col">
                    <span class="running-badge">{formatRupiah(tx.runningBalance)}</span>
                  </td>
                  <td class="recorder-col">{tx.recordedBy || 'Pengurus'}</td>
                  <td class="text-center actions-cell">
                    <button class="btn-action edit" onclick={() => onEditTransaction(tx)} title="Edit Transaksi (Update)">
                      <Edit size={15} />
                    </button>
                    <button class="btn-action delete" onclick={() => onDeleteTransaction(tx.id)} title="Hapus Transaksi (Delete)">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Category Breakdown Sidebar -->
    <div class="card category-card">
      <div class="card-header">
        <h3>Alokasi Per Kategori</h3>
      </div>
      {#if categoryBreakdown.length === 0}
        <div class="empty-cat">Belum ada data alokasi transaksi.</div>
      {:else}
        <div class="category-list">
          {#each categoryBreakdown as cat}
            {@const percent = grandTotalIncome + grandTotalExpense > 0 ? Math.round((cat.total / (grandTotalIncome + grandTotalExpense)) * 100) : 0}
            <div class="cat-item">
              <div class="cat-header">
                <span class="cat-name">{cat.name}</span>
                <span class="cat-amount">{formatRupiah(cat.total)}</span>
              </div>
              <div class="cat-bar-bg">
                <div 
                  class="cat-bar-fill {cat.type}" 
                  style="width: {Math.min(100, Math.max(5, percent))}%;"
                ></div>
              </div>
              <div class="cat-footer">
                <span>{cat.count} Transaksi</span>
                <span>{percent}% dari total</span>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .finance-container {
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

  .header-btns {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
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

  .btn-outline {
    background: transparent;
    border: 1px solid var(--border-color);
    color: var(--text-heading);
  }
  .btn-outline:hover { background: var(--bg-hover); }

  .btn-emerald {
    background: #059669;
    color: white;
  }
  .btn-emerald:hover { background: #047857; }
  .btn-sm { padding: 5px 10px; font-size: 0.78rem; }

  .accounts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 12px;
    width: 100%;
  }

  .account-card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .main-balance {
    background: linear-gradient(135deg, #059669, #047857);
    color: white;
    border: none;
  }

  .acc-label {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }

  .main-balance .acc-label { color: rgba(255, 255, 255, 0.85); }

  .acc-balance {
    font-family: var(--font-mono);
    font-size: 1.25rem;
    font-weight: 700;
    margin: 6px 0;
  }

  .acc-balance-sm {
    font-family: var(--font-mono);
    font-size: 1.05rem;
    font-weight: 700;
    margin: 4px 0;
    color: var(--text-heading);
  }

  .acc-meta {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 0.72rem;
    color: rgba(255, 255, 255, 0.9);
  }

  .acc-mini-details {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 0.7rem;
    color: var(--text-muted);
  }

  .filter-card {
    padding: 12px 16px;
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 12px;
  }

  .filter-row {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    padding: 7px 12px;
    border-radius: 8px;
    flex: 1 1 240px;
  }

  .search-box input {
    background: transparent;
    border: none;
    outline: none;
    color: var(--text-heading);
    width: 100%;
    font-size: 0.85rem;
  }

  .filter-selects {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .filter-selects select {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    padding: 7px 10px;
    border-radius: 8px;
    font-size: 0.82rem;
    outline: none;
  }

  .content-grid {
    display: grid;
    grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr);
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
    gap: 12px;
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }

  .title-with-icon {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .card-header h3 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .summary-text {
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .table-wrapper {
    overflow-x: auto;
    width: 100%;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.84rem;
    text-align: left;
  }

  .data-table th {
    background: var(--bg-hover);
    padding: 8px 10px;
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    border-bottom: 1px solid var(--border-color);
    white-space: nowrap;
  }

  .text-emerald-head {
    color: var(--emerald-accent) !important;
  }

  .data-table td {
    padding: 10px;
    border-bottom: 1px solid var(--border-color);
  }

  .date-col {
    white-space: nowrap;
    font-size: 0.78rem;
    color: var(--text-muted);
  }

  .desc-title {
    font-weight: 600;
    color: var(--text-heading);
  }

  .desc-notes {
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .pill {
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.7rem;
    font-weight: 700;
    white-space: nowrap;
  }

  .pill.infaq_masuk {
    background: rgba(16, 185, 129, 0.15);
    color: #10b981;
  }

  .pill.pengeluaran {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
  }

  .acc-tag {
    font-size: 0.68rem;
    background: var(--bg-hover);
    padding: 2px 5px;
    border-radius: 4px;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .amount-col {
    font-family: var(--font-mono);
    font-weight: 700;
    white-space: nowrap;
  }
  .amount-col.income { color: #10b981; }
  .amount-col.expense { color: #ef4444; }

  .running-balance-col {
    white-space: nowrap;
  }

  .running-badge {
    font-family: var(--font-mono);
    font-weight: 700;
    color: var(--emerald-accent);
    background: rgba(5, 150, 105, 0.1);
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 0.8rem;
  }

  .recorder-col {
    font-size: 0.78rem;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .actions-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }

  .btn-action {
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
  }

  .btn-action.edit { color: #3b82f6; }
  .btn-action.edit:hover { background: rgba(59, 130, 246, 0.15); }

  .btn-action.delete { color: #ef4444; }
  .btn-action.delete:hover { background: rgba(239, 68, 68, 0.15); }

  .empty-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 30px;
    color: var(--text-muted);
  }

  .empty-cat {
    padding: 20px;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.82rem;
  }

  .category-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .cat-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .cat-header {
    display: flex;
    justify-content: space-between;
    font-size: 0.78rem;
  }

  .cat-name { font-weight: 600; color: var(--text-heading); }
  .cat-amount { font-family: var(--font-mono); font-weight: 700; }

  .cat-bar-bg {
    height: 7px;
    background: var(--bg-hover);
    border-radius: 4px;
    overflow: hidden;
  }

  .cat-bar-fill {
    height: 100%;
    border-radius: 4px;
  }

  .cat-bar-fill.infaq_masuk { background: #10b981; }
  .cat-bar-fill.pengeluaran { background: #ef4444; }

  .cat-footer {
    display: flex;
    justify-content: space-between;
    font-size: 0.68rem;
    color: var(--text-muted);
  }

  @media (max-width: 1100px) {
    .content-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
