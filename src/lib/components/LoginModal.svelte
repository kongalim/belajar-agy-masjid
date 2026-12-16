<script>
  import { Lock, User, KeyRound, CheckCircle2, ShieldAlert, X, Eye, EyeOff, Move } from '@lucide/svelte';
  import { draggable } from '../draggable.js';

  let { 
    auth = { pin: '123456', username: 'admin', password: 'admin123' },
    onLoginSuccess = () => {}, 
    onClose = () => {} 
  } = $props();

  let activeAuthTab = $state('pin'); // 'pin' | 'password'
  let pinInput = $state('');
  let usernameInput = $state('');
  let passwordInput = $state('');
  let showPassword = $state(false);
  let errorMessage = $state('');

  const expectedPin = $derived(String(auth?.pin || '123456'));
  const expectedUser = $derived(String(auth?.username || 'admin').trim().toLowerCase());
  const expectedPass = $derived(String(auth?.password || 'admin123'));

  function handlePinKey(num) {
    if (pinInput.length < 6) {
      pinInput += num;
      errorMessage = '';
    }
  }

  function handlePinClear() {
    pinInput = '';
    errorMessage = '';
  }

  function handlePinBackspace() {
    pinInput = pinInput.slice(0, -1);
    errorMessage = '';
  }

  function submitPin() {
    if (pinInput === expectedPin) {
      onLoginSuccess({
        username: 'Admin DMI',
        role: 'Bendahara / Pengurus Utama',
        loginTime: new Date().toISOString()
      });
    } else {
      errorMessage = 'PIN salah. Periksa PIN di menu Pengaturan (atau gunakan PIN default 123456 jika belum diubah).';
      pinInput = '';
    }
  }

  function submitPassword() {
    if (usernameInput.trim().toLowerCase() === expectedUser && passwordInput === expectedPass) {
      onLoginSuccess({
        username: auth?.username || 'Admin DMI',
        role: 'Administrator Utama',
        loginTime: new Date().toISOString()
      });
    } else {
      errorMessage = 'Username atau password salah. Ubah kredensial di menu Pengaturan Masjid.';
    }
  }
</script>

<div class="modal-overlay">
  <div class="modal-card" use:draggable>
    <div class="modal-header">
      <div class="header-left">
        <div class="shield-icon"><Lock size={22} /></div>
        <div>
          <h3>Login Pengurus Masjid</h3>
          <span class="drag-badge" title="Pop-up ini bisa digeser! Klik & tahan untuk memindahkan"><Move size={12} /> Geser Pop-Up</span>
        </div>
      </div>
      <button class="btn-close" onclick={onClose} aria-label="Tutup Modal"><X size={20} /></button>
    </div>

    <!-- Auth Method Tabs -->
    <div class="auth-tabs">
      <button 
        class="tab-btn {activeAuthTab === 'pin' ? 'active' : ''}" 
        onclick={() => { activeAuthTab = 'pin'; errorMessage = ''; }}
      >
        <KeyRound size={16} /> Fast Login PIN (6 Digit)
      </button>
      <button 
        class="tab-btn {activeAuthTab === 'password' ? 'active' : ''}" 
        onclick={() => { activeAuthTab = 'password'; errorMessage = ''; }}
      >
        <User size={16} /> Username & Password
      </button>
    </div>

    <div class="modal-body">
      {#if errorMessage}
        <div class="error-banner">
          <ShieldAlert size={18} />
          <span>{errorMessage}</span>
        </div>
      {/if}

      {#if activeAuthTab === 'pin'}
        <div class="pin-section">
          <span class="pin-hint">Masukkan PIN 6 digit pengurus masjid:</span>
          
          <div class="pin-display">
            {#each Array(6) as _, i}
              <div class="pin-dot {i < pinInput.length ? 'filled' : ''}"></div>
            {/each}
          </div>

          <!-- Numpad Grid -->
          <div class="numpad-grid">
            {#each [1, 2, 3, 4, 5, 6, 7, 8, 9] as num}
              <button class="num-btn" onclick={() => handlePinKey(String(num))}>{num}</button>
            {/each}
            <button class="num-btn action-btn" onclick={handlePinClear}>C</button>
            <button class="num-btn" onclick={() => handlePinKey('0')}>0</button>
            <button class="num-btn action-btn" onclick={handlePinBackspace}>⌫</button>
          </div>

          <button class="btn btn-emerald btn-full" onclick={submitPin} disabled={pinInput.length !== 6}>
            <CheckCircle2 size={18} /> Masuk Mode Admin
          </button>
        </div>
      {:else}
        <form class="password-form" onsubmit={(e) => { e.preventDefault(); submitPassword(); }}>
          <div class="form-group">
            <label for="login-username">Username Pengurus</label>
            <div class="input-with-icon">
              <User size={18} class="input-icon" />
              <input 
                id="login-username"
                type="text" 
                bind:value={usernameInput} 
                placeholder="admin" 
                required 
              />
            </div>
            <span class="field-hint">Default Username: <strong>admin</strong></span>
          </div>

          <div class="form-group">
            <label for="login-password">Password</label>
            <div class="input-with-icon">
              <Lock size={18} class="input-icon" />
              <input 
                id="login-password"
                type={showPassword ? 'text' : 'password'} 
                bind:value={passwordInput} 
                placeholder="admin123" 
                required 
              />
              <button 
                type="button" 
                class="toggle-eye" 
                onclick={() => (showPassword = !showPassword)}
              >
                {#if showPassword}
                  <EyeOff size={18} />
                {:else}
                  <Eye size={18} />
                {/if}
              </button>
            </div>
            <span class="field-hint">Default Password: <strong>admin123</strong></span>
          </div>

          <button type="submit" class="btn btn-emerald btn-full">
            <CheckCircle2 size={18} /> Login Akun Pengurus
          </button>
        </form>
      {/if}
    </div>
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    padding: 12px;
    overflow: hidden;
  }

  .modal-card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 20px;
    width: 440px;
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
    padding: 16px 20px;
    border-bottom: 1px solid var(--border-color);
    user-select: none;
    flex-shrink: 0;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .shield-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: linear-gradient(135deg, #059669, #047857);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .modal-header h3 {
    margin: 0;
    font-size: 1.05rem;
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
    margin-top: 2px;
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

  .auth-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    background: var(--bg-hover);
    padding: 4px;
    gap: 4px;
    border-bottom: 1px solid var(--border-color);
  }

  .tab-btn {
    padding: 10px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }

  .tab-btn.active {
    background: var(--card-bg);
    color: var(--emerald-accent);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .modal-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    overflow-y: auto;
    flex: 1 1 auto;
    min-height: 0;
  }

  .error-banner {
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid #ef4444;
    color: #ef4444;
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 0.82rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .pin-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .pin-hint {
    font-size: 0.85rem;
    color: var(--text-muted);
    text-align: center;
  }

  .pin-display {
    display: flex;
    gap: 12px;
  }

  .pin-dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid var(--border-color);
    transition: all 0.2s ease;
  }

  .pin-dot.filled {
    background: var(--emerald-accent);
    border-color: var(--emerald-accent);
    box-shadow: 0 0 10px rgba(5, 150, 105, 0.5);
  }

  .numpad-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    width: 100%;
    max-width: 280px;
  }

  .num-btn {
    height: 52px;
    border-radius: 12px;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    color: var(--text-heading);
    font-size: 1.3rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .num-btn:hover {
    background: var(--border-color);
    transform: scale(1.03);
  }

  .action-btn {
    font-size: 1rem;
    color: var(--text-muted);
  }

  .password-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-group label {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-muted);
  }

  .input-with-icon {
    display: flex;
    align-items: center;
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    border-radius: 10px;
    padding: 0 12px;
    gap: 8px;
  }

  .input-icon {
    color: var(--text-muted);
  }

  .input-with-icon input {
    flex-grow: 1;
    background: transparent;
    border: none;
    outline: none;
    padding: 12px 0;
    color: var(--text-heading);
    font-size: 0.9rem;
  }

  .toggle-eye {
    background: transparent;
    border: none;
    color: var(--text-muted);
    cursor: pointer;
  }

  .field-hint {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .btn-full {
    width: 100%;
    padding: 12px;
    font-size: 0.92rem;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .btn-emerald {
    background: #059669;
    color: white;
    border: none;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-emerald:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
