const API_BASE = '/api';

const state = {
  importedAddress: null
};

function showResult(message, isError = false) {
  const result = document.getElementById('result');
  if (!result) return;
  result.className = `output ${isError ? 'error' : 'ok'}`;
  result.textContent = message;
}

async function importWallet() {
  const seedEl = document.getElementById('seedPhrase');
  const keyEl = document.getElementById('privateKey');
  const copyBtn = document.getElementById('copyAddressBtn');

  const seedPhrase = (seedEl?.value || '').trim();
  const privateKey = (keyEl?.value || '').trim();

  if (!seedPhrase && !privateKey) {
    showResult('Provide a seed phrase or private key.', true);
    return;
  }

  if (seedPhrase && privateKey) {
    showResult('Use only one credential type at a time.', true);
    return;
  }

  try {
    const payload = seedPhrase ? { seedPhrase } : { privateKey };

    const response = await fetch(`${API_BASE}/wallet/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Import request failed');
    }

    state.importedAddress = data.wallet?.address || null;
    if (copyBtn) {
      copyBtn.disabled = !state.importedAddress;
    }

    if (seedEl) seedEl.value = '';
    if (keyEl) keyEl.value = '';

    showResult(
      `Imported wallet\n` +
      `Address: ${data.wallet.address}\n` +
      `Public key: ${data.wallet.publicKey}\n` +
      `Balance: ${data.wallet.balance} QTC\n` +
      `Already loaded: ${data.alreadyExists ? 'yes' : 'no'}`
    );
  } catch (error) {
    showResult(`Import failed: ${error.message}`, true);
  }
}

async function copyAddress() {
  if (!state.importedAddress) {
    showResult('No imported address available yet.', true);
    return;
  }

  try {
    await navigator.clipboard.writeText(state.importedAddress);
    showResult(`Address copied: ${state.importedAddress}`);
  } catch (error) {
    showResult(`Copy failed: ${error.message}`, true);
  }
}

document.getElementById('importBtn')?.addEventListener('click', importWallet);
document.getElementById('copyAddressBtn')?.addEventListener('click', copyAddress);
