<script>
  import { Trash2, AlertTriangle, X, Move } from '@lucide/svelte';
  import { draggable } from '../draggable.js';

  let { 
    itemTitle = 'data ini', 
    itemSubtitle = '',
    onConfirm = () => {}, 
    onCancel = () => {} 
  } = $props();
</script>

<div class="modal-overlay">
  <div class="modal-card" use:draggable>
    <div class="modal-header">
      <div class="header-left">
        <div class="warning-icon-box">
          <AlertTriangle size={22} />
        </div>
        <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan untuk memindahkan"><Move size={12} /> Geser Pop-Up</span>
      </div>
      <button type="button" class="btn-close" onclick={onCancel} aria-label="Tutup Modal"><X size={20} /></button>
    </div>

    <div class="modal-body">
      <h3 class="confirm-title">Konfirmasi Hapus Data</h3>
      <p class="confirm-desc">
        Apakah Anda yakin ingin menghapus <strong>"{itemTitle}"</strong>?
      </p>

      {#if itemSubtitle}
        <div class="item-subtitle-badge">{itemSubtitle}</div>
      {/if}

      <div class="warning-note">
        <AlertTriangle size={16} />
        <span>Tindakan ini tidak dapat dibatalkan.</span>
      </div>
    </div>

    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick={onCancel}>Batal</button>
      <button type="button" class="btn btn-danger" onclick={onConfirm}>
        <Trash2 size={16} /> Ya, Hapus Data
      </button>
    </div>
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2500;
    padding: 12px;
    overflow: hidden;
  }

  .modal-card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 18px;
    width: 440px;
    max-width: 100%;
    max-height: calc(100vh - 24px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    animation: popIn 0.2s ease-out;
    min-height: 0;
  }

  @keyframes popIn {
    from { transform: scale(0.92); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 10px 20px;
    user-select: none;
    flex-shrink: 0;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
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

  .warning-icon-box {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #ef4444;
    display: flex;
    align-items: center;
    justify-content: center;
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
    padding: 10px 20px 16px 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
    flex: 1 1 auto;
    min-height: 0;
  }

  .confirm-title {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text-heading);
  }

  .confirm-desc {
    font-size: 0.88rem;
    color: var(--text-muted);
    line-height: 1.4;
  }

  .confirm-desc strong {
    color: var(--text-heading);
  }

  .item-subtitle-badge {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    font-weight: 700;
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
    padding: 6px 12px;
    border-radius: 8px;
    display: inline-block;
  }

  .warning-note {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
    color: #ef4444;
    font-weight: 600;
    margin-top: 4px;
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
    position: sticky;
    bottom: 0;
    z-index: 10;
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

  .btn-outline {
    background: transparent;
    border: 1px solid var(--border-color);
    color: var(--text-heading);
  }

  .btn-danger {
    background: #dc2626;
    color: white;
  }

  .btn-danger:hover {
    background: #b91c1c;
  }
</style>
