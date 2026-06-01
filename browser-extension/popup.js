const API_BASE = 'http://localhost:3000/api';

// UI Elements
const elements = {
  statusHeader: document.getElementById('status-header'),
  address: document.getElementById('address'),
  balance: document.getElementById('balance'),
  toAddress: document.getElementById('to-address'),
  amount: document.getElementById('amount'),
  txStatus: document.getElementById('tx-status'),
  copyAddrBtn: document.getElementById('copy-addr'),
  refreshBtn: document.getElementById('refresh-balance'),
  sendBtn: document.getElementById('send-btn'),
  openAppBtn: document.getElementById('open-app')
};

// API helper
async function api(path, options = {}) {
  try {
    const response = await fetch(API_BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { ok: true, data: await response.json() };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

// Status message
function setStatus(message, type = 'loading') {
  elements.txStatus.className = `status ${type}`;
  elements.txStatus.textContent = message;
}

// Load wallet from storage
async function loadWallet() {
  let wallet = await chrome.storage.local.get('wallet');
  if (!wallet.wallet) {
    // Create new wallet
    const result = await api('/wallet/create', { method: 'POST', body: '{}' });
    if (result.ok) {
      wallet = { wallet: result.data };
      await chrome.storage.local.set(wallet);
    }
  }
  return wallet.wallet;
}

// Update UI
async function updateUI() {
  const wallet = await loadWallet();
  if (!wallet) {
    elements.statusHeader.textContent = 'No connection';
    return;
  }

  elements.address.textContent = wallet.address;
  elements.statusHeader.textContent = '✓ Connected';

  const balResult = await api(`/wallet/${wallet.address}/balance`);
  if (balResult.ok) {
    elements.balance.textContent = balResult.data.balance + ' Q';
  }
}

// Event listeners
elements.copyAddrBtn.addEventListener('click', async () => {
  const wallet = await loadWallet();
  await navigator.clipboard.writeText(wallet.address);
  setStatus('Address copied!', 'ok');
});

elements.refreshBtn.addEventListener('click', updateUI);

elements.sendBtn.addEventListener('click', async () => {
  const wallet = await loadWallet();
  const to = elements.toAddress.value.trim();
  const amt = parseFloat(elements.amount.value);

  if (!to || !amt || amt <= 0) {
    setStatus('Enter valid address and amount', 'error');
    return;
  }

  setStatus('Creating transaction...', 'loading');

  const result = await api('/transaction/create', {
    method: 'POST',
    body: JSON.stringify({
      fromAddress: wallet.address,
      toAddress: to,
      amount: amt,
      feeMarket: { maxFeeRate: 0.05, priorityFeeRate: 0.01 }
    })
  });

  if (result.ok) {
    setStatus(`✓ Sent! Hash: ${result.data.transactionHash.substring(0, 16)}...`, 'ok');
    elements.toAddress.value = '';
    elements.amount.value = '';
    setTimeout(updateUI, 2000);
  } else {
    setStatus(`Error: ${result.error}`, 'error');
  }
});

elements.openAppBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: 'http://localhost:3000' });
});

// Init
updateUI();
setInterval(updateUI, 5000);
