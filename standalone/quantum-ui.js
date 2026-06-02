/**
 * Quantum Blockchain Genesis - UI Controller
 * Handles all user interface interactions and updates
 */

const API_BASE = '/api';

async function api(path, options = {}) {
    try {
        const response = await fetch(API_BASE + path, {
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`${response.status} ${response.statusText}: ${errorText}`);
        }
        return await response.json();
    } catch (error) {
        throw new Error(error.message || 'Network error');
    }
}

// Tab management
function showTab(tabName, event) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab content
    const targetContent = document.getElementById(tabName);
    if (targetContent) {
        targetContent.classList.add('active');
    }
    
    // Add active class to selected tab
    if (event && event.target) {
        event.target.classList.add('active');
    }
    
    // Update content based on tab
    switch(tabName) {
        case 'blockchain':
            updateBlockchainVisual();
            updateTransactionList();
            break;
        case 'defi':
            refreshPools();
            break;
        case 'bridge':
            refreshBridgeStats();
            break;
        case 'consensus':
            refreshConsensusStats();
            refreshValidators();
            break;
    }
}

// Utility functions for UI
function showOutput(elementId, content, isError = false) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.remove('hidden');
        element.textContent = content;
        element.className = `output ${isError ? 'error' : 'success'}`;
    }
}

function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.remove('hidden');
        element.innerHTML = '<div class="loading"><div class="spinner"></div><p>Processing...</p></div>';
        element.className = 'output';
    }
}

function hideOutput(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.add('hidden');
    }
}

function clearWalletQr() {
    const container = document.getElementById('walletQr');
    const qrHolder = document.getElementById('walletQrCode');
    if (qrHolder) {
        qrHolder.innerHTML = '';
    }
    if (container) {
        container.classList.add('hidden');
    }
}

function renderWalletQr(address) {
    const container = document.getElementById('walletQr');
    const qrHolder = document.getElementById('walletQrCode');

    if (!container || !qrHolder) return;

    qrHolder.innerHTML = '';

    new QRCode(qrHolder, {
        text: address,
        width: 220,
        height: 220,
        colorDark: '#0f172a',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });
    container.classList.remove('hidden');
}

// Dashboard updates
function updateDashboard() {
    if (!quantumBlockchain) return;
    
    // Update stats
    document.getElementById('blockCount').textContent = quantumBlockchain.chain.length;
    document.getElementById('transactionCount').textContent = quantumBlockchain.pendingTransactions.length;
    document.getElementById('totalSupply').textContent = quantumBlockchain.totalSupply;
    
    if (quantumConsensus) {
        const stats = quantumConsensus.getConsensusStats();
        document.getElementById('validatorCount').textContent = stats.activeValidators;
    }
}

// Blockchain tab functions
function updateBlockchainVisual() {
    if (!quantumBlockchain) return;
    
    const visual = document.getElementById('blockchainVisual');
    visual.innerHTML = '';
    
    quantumBlockchain.chain.forEach(block => {
        const blockElement = document.createElement('div');
        blockElement.className = 'block';
        blockElement.innerHTML = `
            <div><strong>Block ${block.index}</strong></div>
            <div>Txns: ${block.data.transactions ? block.data.transactions.length : 0}</div>
            <div class="block-hash">${block.hash ? block.hash.substring(0, 16) + '...' : 'Mining...'}</div>
        `;
        visual.appendChild(blockElement);
    });
}

function updateTransactionList() {
    if (!quantumBlockchain) return;
    
    const list = document.getElementById('transactionList');
    list.innerHTML = '';
    
    // Get recent transactions from all blocks
    const allTransactions = [];
    quantumBlockchain.chain.forEach(block => {
        if (block.data.transactions) {
            block.data.transactions.forEach(tx => {
                allTransactions.push({...tx, blockIndex: block.index});
            });
        }
    });
    
    // Show last 10 transactions
    const recentTx = allTransactions.slice(-10).reverse();
    
    if (recentTx.length === 0) {
        list.innerHTML = '<p>No transactions yet</p>';
        return;
    }
    
    recentTx.forEach(tx => {
        const txElement = document.createElement('div');
        txElement.className = 'transaction-item';
        txElement.innerHTML = `
            <div><strong>Block ${tx.blockIndex}</strong></div>
            <div>From: ${formatAddress(tx.fromAddress || 'Genesis')}</div>
            <div>To: ${formatAddress(tx.toAddress)}</div>
            <div>Amount: ${formatAmount(tx.amount)} QTC</div>
            <div>Time: ${new Date(tx.timestamp).toLocaleTimeString()}</div>
        `;
        list.appendChild(txElement);
    });
}

// Wallet tab functions
async function createWallet() {
    clearWalletQr();
    showLoading('walletOutput');
    
    try {
        const wallet = new QuantumWallet();
        const address = await wallet.address;
        
        // Store wallet for later use
        userWallets.set(address, wallet);
        
        showOutput('walletOutput', 
            `Wallet Created Successfully!\n\n` +
            `Address: ${address}\n` +
            `Public Key: ${await wallet.publicKey}\n` +
            `Private Key: ${wallet.privateKey}\n` +
            `Balance: 0 QTC\n\n` +
            `⚠️ Save your private key securely!`
        );
        renderWalletQr(address);
    } catch (error) {
        showOutput('walletOutput', `Error: ${error.message}`, true);
    }
}

async function importWalletFromCredentials() {
    const seedPhraseInput = document.getElementById('restoreSeedPhrase');
    const privateKeyInput = document.getElementById('restorePrivateKey');
    const seedPhrase = seedPhraseInput ? seedPhraseInput.value.trim() : '';
    const privateKey = privateKeyInput ? privateKeyInput.value.trim() : '';

    if (!seedPhrase && !privateKey) {
        showOutput('restoreWalletOutput', 'Provide a seed phrase or a private key.', true);
        return;
    }

    if (seedPhrase && privateKey) {
        showOutput('restoreWalletOutput', 'Use either seed phrase or private key, not both.', true);
        return;
    }

    showLoading('restoreWalletOutput');

    try {
        const payload = seedPhrase ? { seedPhrase } : { privateKey };
        const result = await api('/wallet/import', {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        const wallet = result.wallet || {};
        const address = wallet.address || '';

        if (address) {
            const fromAddressInput = document.getElementById('fromAddress');
            const balanceAddressInput = document.getElementById('balanceAddress');
            const aiSourceAddressInput = document.getElementById('aiSourceAddress');
            const minerAddressInput = document.getElementById('minerAddress');

            if (fromAddressInput) fromAddressInput.value = address;
            if (balanceAddressInput) balanceAddressInput.value = address;
            if (aiSourceAddressInput) aiSourceAddressInput.value = address;
            if (minerAddressInput) minerAddressInput.value = address;
            renderWalletQr(address);
        }

        if (seedPhraseInput) seedPhraseInput.value = '';
        if (privateKeyInput) privateKeyInput.value = '';

        showOutput(
            'restoreWalletOutput',
            `Wallet imported successfully!\n\n` +
            `Address: ${wallet.address}\n` +
            `Public Key: ${wallet.publicKey}\n` +
            `Balance: ${formatAmount(wallet.balance || 0)} QTC\n` +
            `Already Loaded: ${result.alreadyExists ? 'Yes' : 'No'}`
        );
    } catch (error) {
        showOutput('restoreWalletOutput', `Import failed: ${error.message}`, true);
    }
}

function checkBalance() {
    const address = document.getElementById('balanceAddress').value;
    if (!address) {
        showOutput('balanceOutput', 'Please enter a wallet address', true);
        return;
    }

    if (!quantumBlockchain) {
        showOutput('balanceOutput', 'Blockchain not initialized', true);
        return;
    }

    const balance = quantumBlockchain.getBalance(address);
    showOutput('balanceOutput', 
        `Balance for ${formatAddress(address)}: ${formatAmount(balance)} QTC`
    );
}

async function sendTransaction() {
    const fromAddress = document.getElementById('fromAddress').value;
    const toAddress = document.getElementById('toAddress').value;
    const amount = parseFloat(document.getElementById('amount').value);

    if (!fromAddress || !toAddress || !amount) {
        showOutput('transactionOutput', 'Please fill in all fields', true);
        return;
    }

    if (!quantumBlockchain) {
        showOutput('transactionOutput', 'Blockchain not initialized', true);
        return;
    }

    showLoading('transactionOutput');

    try {
        // Check if we have the wallet
        let wallet = userWallets.get(fromAddress);
        if (!wallet) {
            // Create a temporary wallet for demonstration
            wallet = new QuantumWallet();
        }

        const transaction = await wallet.createTransaction(toAddress, amount);
        quantumBlockchain.addTransaction(transaction);
        
        showOutput('transactionOutput', 
            `Transaction Created!\n\n` +
            `From: ${formatAddress(fromAddress)}\n` +
            `To: ${formatAddress(toAddress)}\n` +
            `Amount: ${formatAmount(amount)} QTC\n` +
            `Status: Added to pending pool\n\n` +
            `Mine a block to confirm the transaction.`
        );
    } catch (error) {
        showOutput('transactionOutput', `Error: ${error.message}`, true);
    }
}

function aiSuggestTransaction() {
    const source = document.getElementById('aiSourceAddress').value;
    const destination = document.getElementById('aiDestinationHint').value;
    const useCase = document.getElementById('aiUseCase').value;

    if (!source) {
        showOutput('aiOutput', 'Enter a source wallet address for the AI assistant.', true);
        return;
    }

    if (!quantumBlockchain) {
        showOutput('aiOutput', 'Blockchain not initialized', true);
        return;
    }

    const balance = quantumBlockchain.getBalance(source);
    if (balance <= 0) {
        showOutput('aiOutput', `No balance found for ${formatAddress(source)}.`, true);
        return;
    }

    let suggestedAmount = Math.max(0.01, Math.min(balance * 0.25, balance));
    let message = '';
    let target = destination || 'qb13cc27ce556677ad2f6816d5ea500f6143166bf7';

    switch (useCase) {
        case 'save':
            suggestedAmount = Math.max(0.01, balance * 0.10);
            message = `AI recommends a conservative transfer to preserve balance.`;
            break;
        case 'bridge':
            suggestedAmount = Math.max(0.01, balance * 0.30);
            target = '3LqERDaxMG8W9FG1p8bpBqF92CeBV7R6Zx';
            message = `AI suggests sending a bridge-sized amount to a BTC gateway.\n`;
            break;
        default:
            message = `AI recommends a quick transfer.`;
            break;
    }

    const result = {
        source,
        destination: target,
        amount: parseFloat(suggestedAmount.toFixed(6)),
        message
    };

    window.aiTransactionSuggestion = result;
    document.getElementById('aiDestinationHint').value = target;

    showOutput('aiOutput', 
        `${message}\n\n` +
        `Source: ${formatAddress(result.source)}\n` +
        `Destination: ${formatAddress(result.destination)}\n` +
        `Suggested Amount: ${formatAmount(result.amount)} QTC` 
    );
}

function aiApplySuggestion() {
    const suggestion = window.aiTransactionSuggestion;
    if (!suggestion) {
        showOutput('aiOutput', 'Run AI suggestion first.', true);
        return;
    }

    document.getElementById('fromAddress').value = suggestion.source;
    document.getElementById('toAddress').value = suggestion.destination;
    document.getElementById('amount').value = suggestion.amount;
    showOutput('aiOutput', 'Suggestion applied to the transaction form. You can now send it.', false);
}

async function mineBlock() {
    const minerAddress = document.getElementById('minerAddress').value;
    if (!minerAddress) {
        showOutput('miningOutput', 'Please enter miner address', true);
        return;
    }

    if (!quantumBlockchain) {
        showOutput('miningOutput', 'Blockchain not initialized', true);
        return;
    }

    showLoading('miningOutput');

    try {
        const block = await quantumBlockchain.minePendingTransactions(minerAddress);
        
        showOutput('miningOutput', 
            `Block Mined Successfully!\n\n` +
            `Block Index: ${block.index}\n` +
            `Block Hash: ${block.hash}\n` +
            `Transactions: ${block.data.transactions.length}\n` +
            `Miner Reward: ${quantumBlockchain.miningReward} QTC\n` +
            `Total Blocks: ${quantumBlockchain.chain.length}`
        );
        
        // Update dashboard and visuals
        updateDashboard();
        updateBlockchainVisual();
        updateTransactionList();
        
    } catch (error) {
        showOutput('miningOutput', `Error: ${error.message}`, true);
    }
}

// DeFi tab functions
function createLiquidityPool() {
    const tokenA = document.getElementById('tokenA').value;
    const tokenB = document.getElementById('tokenB').value;
    const amountA = parseFloat(document.getElementById('amountA').value);
    const amountB = parseFloat(document.getElementById('amountB').value);
    const creator = document.getElementById('poolCreator').value;

    if (!tokenA || !tokenB || !amountA || !amountB || !creator) {
        showOutput('poolOutput', 'Please fill in all fields', true);
        return;
    }

    if (!quantumDeFi) {
        showOutput('poolOutput', 'DeFi protocol not initialized', true);
        return;
    }

    showLoading('poolOutput');

    try {
        const poolId = quantumDeFi.createLiquidityPool(tokenA, tokenB, amountA, amountB, creator);
        
        showOutput('poolOutput', 
            `Liquidity Pool Created!\n\n` +
            `Pool ID: ${poolId}\n` +
            `Token Pair: ${tokenA}/${tokenB}\n` +
            `Initial Liquidity: ${formatAmount(amountA)} ${tokenA} / ${formatAmount(amountB)} ${tokenB}\n` +
            `Creator: ${formatAddress(creator)}\n` +
            `Total LP Tokens: ${formatAmount(Math.sqrt(amountA * amountB))}`
        );
        
        // Update pools list
        refreshPools();
        updatePoolSelect();
        
    } catch (error) {
        showOutput('poolOutput', `Error: ${error.message}`, true);
    }
}

function performSwap() {
    const poolSelect = document.getElementById('swapPoolSelect');
    const poolId = poolSelect.value;
    const inputToken = document.getElementById('inputToken').value;
    const inputAmount = parseFloat(document.getElementById('inputAmount').value);
    const minOutput = parseFloat(document.getElementById('minOutput').value);
    const swapperAddress = document.getElementById('swapperAddress').value;

    if (!poolId || !inputToken || !inputAmount || !minOutput || !swapperAddress) {
        showOutput('swapOutput', 'Please fill in all fields', true);
        return;
    }

    if (!quantumDeFi) {
        showOutput('swapOutput', 'DeFi protocol not initialized', true);
        return;
    }

    showLoading('swapOutput');

    try {
        const result = quantumDeFi.swap(poolId, inputToken, inputAmount, minOutput, swapperAddress);
        
        showOutput('swapOutput', 
            `Swap Executed Successfully!\n\n` +
            `Input: ${formatAmount(inputAmount)} ${inputToken}\n` +
            `Output: ${formatAmount(result.amountOut)}\n` +
            `Fee Paid: ${formatAmount(result.fee)}\n` +
            `Trader: ${formatAddress(swapperAddress)}\n` +
            `Pool ID: ${poolId}`
        );
        
        // Refresh pools to show updated reserves
        refreshPools();
        
    } catch (error) {
        showOutput('swapOutput', `Error: ${error.message}`, true);
    }
}

function createOrthUsdcPool() {
    const creator = document.getElementById('quickPoolCreator').value;
    if (!creator) {
        showOutput('quickPoolOutput', 'Enter a creator address for the pool', true);
        return;
    }

    if (!quantumDeFi) {
        showOutput('quickPoolOutput', 'DeFi protocol not initialized', true);
        return;
    }

    try {
        const poolId = quantumDeFi.createLiquidityPool('ORTH', 'USDC', 20, 2000, creator);
        showOutput('quickPoolOutput', 
            `ORTH/USDC Pool Created!\n\n` +
            `Pool ID: ${poolId}\n` +
            `ORTH Reserve: 20\n` +
            `USDC Reserve: 2000\n` +
            `Creator: ${formatAddress(creator)}`
        );
        refreshPools();
        updatePoolSelect();
    } catch (error) {
        showOutput('quickPoolOutput', `Error: ${error.message}`, true);
    }
}

function autoFillOrthUsdcSwap() {
    if (!quantumDeFi) {
        showOutput('swapOutput', 'DeFi protocol not initialized', true);
        return;
    }

    const pools = Array.from(quantumDeFi.liquidityPools.values()).filter(pool =>
        (pool.tokenA === 'ORTH' && pool.tokenB === 'USDC') ||
        (pool.tokenA === 'USDC' && pool.tokenB === 'ORTH')
    );

    if (pools.length === 0) {
        showOutput('swapOutput', 'No ORTH/USDC pool found. Create one first.', true);
        return;
    }

    const bestPool = pools.reduce((winner, pool) => {
        const reserveA = parseFloat(pool.reserveA || 0);
        const reserveB = parseFloat(pool.reserveB || 0);
        const liquidity = reserveA + reserveB;
        return liquidity > (winner.liquidity || 0) ? { pool, liquidity } : winner;
    }, { pool: null, liquidity: 0 }).pool;

    if (!bestPool) {
        showOutput('swapOutput', 'Unable to select the best ORTH/USDC pool.', true);
        return;
    }

    const poolSelect = document.getElementById('swapPoolSelect');
    if (poolSelect) {
        poolSelect.value = bestPool.id;
    }

    document.getElementById('inputToken').value = 'ORTH';
    document.getElementById('inputAmount').value = 1;
    document.getElementById('minOutput').value = 0.95;

    const expectedOutput = estimateSwapOutput(bestPool, 'ORTH', 1);
    const expectedOutputText = expectedOutput !== null ? `${formatAmount(expectedOutput)} USDC` : 'unavailable';

    showOutput('swapOutput', 
        `Selected best ORTH/USDC pool ${bestPool.id} by liquidity. ` +
        `Input ready for 1 ORTH -> USDC. Expected output: ${expectedOutputText}.`,
        false
    );
}

function estimateSwapOutput(pool, tokenIn, amountIn) {
    if (!pool || amountIn <= 0) return null;

    const feeRate = 0.003;
    const amountInWithFee = amountIn * (1 - feeRate);

    let reserveIn, reserveOut;
    if (tokenIn === pool.tokenA) {
        reserveIn = parseFloat(pool.reserveA) || 0;
        reserveOut = parseFloat(pool.reserveB) || 0;
    } else if (tokenIn === pool.tokenB) {
        reserveIn = parseFloat(pool.reserveB) || 0;
        reserveOut = parseFloat(pool.reserveA) || 0;
    } else {
        return null;
    }

    if (reserveIn <= 0 || reserveOut <= 0) return null;

    return (amountInWithFee * reserveOut) / (reserveIn + amountInWithFee);
}

function refreshPools() {
    if (!quantumDeFi) return;
    
    const poolsList = document.getElementById('poolsList');
    poolsList.innerHTML = '';
    
    if (quantumDeFi.liquidityPools.size === 0) {
        poolsList.innerHTML = '<p>No liquidity pools created yet.</p>';
        return;
    }
    
    quantumDeFi.liquidityPools.forEach((pool, poolId) => {
        const poolElement = document.createElement('div');
        poolElement.className = 'pool-item';
        poolElement.innerHTML = `
            <div><strong>${pool.tokenA}/${pool.tokenB} Pool</strong></div>
            <div>Pool ID: ${poolId}</div>
            <div>Reserves: ${formatAmount(pool.reserveA)} ${pool.tokenA} / ${formatAmount(pool.reserveB)} ${pool.tokenB}</div>
            <div>Total Liquidity: ${formatAmount(pool.totalLiquidity)}</div>
            <div>Creator: ${formatAddress(pool.creator)}</div>
            <div>Created: ${new Date(pool.createdAt).toLocaleDateString()}</div>
        `;
        poolsList.appendChild(poolElement);
    });
}

function updatePoolSelect() {
    if (!quantumDeFi) return;
    
    const select = document.getElementById('swapPoolSelect');
    select.innerHTML = '<option value="">Select a liquidity pool</option>';
    
    quantumDeFi.liquidityPools.forEach((pool, poolId) => {
        const option = document.createElement('option');
        option.value = poolId;
        option.textContent = `${pool.tokenA}/${pool.tokenB} Pool`;
        select.appendChild(option);
    });
}

function stakeTokens() {
    const amount = parseFloat(document.getElementById('stakeAmount').value);
    const staker = document.getElementById('stakerAddress').value;

    if (!amount || !staker) {
        showOutput('stakingOutput', 'Please fill in all fields', true);
        return;
    }

    if (!quantumDeFi) {
        showOutput('stakingOutput', 'DeFi protocol not initialized', true);
        return;
    }

    try {
        const result = quantumDeFi.stake(amount, staker);
        
        showOutput('stakingOutput', 
            `Tokens Staked Successfully!\n\n` +
            `Amount Staked: ${formatAmount(amount)} QTC\n` +
            `Pool ID: ${result.poolId}\n` +
            `Total Staked: ${formatAmount(result.totalStaked)} QTC\n` +
            `Staker: ${formatAddress(staker)}\n\n` +
            `You will earn staking rewards over time.`
        );
        
    } catch (error) {
        showOutput('stakingOutput', `Error: ${error.message}`, true);
    }
}

function unstakeTokens() {
    showOutput('stakingOutput', 'Unstaking feature coming soon!', false);
}

// Bridge tab functions
async function lockBitcoin() {
    const bitcoinTxHash = document.getElementById('btcTxHash').value;
    const amount = parseFloat(document.getElementById('btcAmount').value);
    const quantumRecipient = document.getElementById('quantumRecipient').value;

    if (!bitcoinTxHash || !amount || !quantumRecipient) {
        showOutput('lockOutput', 'Please fill in all fields', true);
        return;
    }

    if (!bitcoinBridge) {
        showOutput('lockOutput', 'Bridge not initialized', true);
        return;
    }

    showLoading('lockOutput');

    try {
        const result = await bitcoinBridge.lockBitcoinAndMint(bitcoinTxHash, amount, quantumRecipient);
        
        showOutput('lockOutput', 
            `Bitcoin Locked Successfully!\n\n` +
            `Bitcoin TX: ${bitcoinTxHash}\n` +
            `Amount Locked: ${formatAmount(amount)} BTC\n` +
            `Quantum Minted: ${formatAmount(result.mintAmount)} QTC\n` +
            `Bridge Fee: ${formatAmount(result.fee)} BTC\n` +
            `Transfer ID: ${result.transferId}\n` +
            `Recipient: ${formatAddress(quantumRecipient)}`
        );
        
        refreshBridgeStats();
        
    } catch (error) {
        showOutput('lockOutput', `Error: ${error.message}`, true);
    }
}

async function burnQuantum() {
    const quantumSender = document.getElementById('quantumSender').value;
    const amount = parseFloat(document.getElementById('quantumAmount').value);
    const bitcoinRecipient = document.getElementById('btcRecipient').value;

    if (!quantumSender || !amount || !bitcoinRecipient) {
        showOutput('burnOutput', 'Please fill in all fields', true);
        return;
    }

    if (!bitcoinBridge) {
        showOutput('burnOutput', 'Bridge not initialized', true);
        return;
    }

    showLoading('burnOutput');

    try {
        const result = await bitcoinBridge.burnQuantumAndUnlock(quantumSender, amount, bitcoinRecipient);
        
        showOutput('burnOutput', 
            `Quantum Tokens Burned Successfully!\n\n` +
            `Amount Burned: ${formatAmount(amount)} QTC\n` +
            `Bitcoin Unlocked: ${formatAmount(result.unlockAmount)} BTC\n` +
            `Bitcoin TX: ${result.bitcoinTxHash}\n` +
            `Bridge Fee: ${formatAmount(result.fee)} QTC\n` +
            `Transfer ID: ${result.transferId}\n` +
            `Bitcoin Recipient: ${formatAddress(bitcoinRecipient)}`
        );
        
        refreshBridgeStats();
        
    } catch (error) {
        showOutput('burnOutput', `Error: ${error.message}`, true);
    }
}

async function swapOrthToBTC() {
    const fromAddress = document.getElementById('orthSender').value;
    const amount = parseFloat(document.getElementById('orthAmount').value);
    const bitcoinRecipient = document.getElementById('orthBitcoinRecipient').value;

    if (!amount || !bitcoinRecipient) {
        showOutput('orthSwapOutput', 'Enter an ORTH amount and Bitcoin recipient address', true);
        return;
    }

    showLoading('orthSwapOutput');
    try {
        const result = await api('/bridge/swap-orth-btc', {
            method: 'POST',
            body: JSON.stringify({ fromAddress, amount, bitcoinRecipient })
        });

        showOutput('orthSwapOutput', 
            `ORTH Swap to BTC complete!\n\n` +
            `Amount ORTH: ${formatAmount(amount)}\n` +
            `Received BTC: ${result.btcAmount}\n` +
            `Fee: ${result.fee}\n` +
            `Bitcoin TX: ${result.txId}\n` +
            `Recipient: ${formatAddress(bitcoinRecipient)}`
        );
    } catch (error) {
        showOutput('orthSwapOutput', `Error: ${error.message}`, true);
    }
}

function refreshBridgeStats() {
    if (!bitcoinBridge) return;
    
    const stats = bitcoinBridge.getBridgeStats();
    
    document.getElementById('totalLocked').textContent = formatAmount(stats.totalLocked);
    document.getElementById('totalMinted').textContent = formatAmount(stats.totalMinted);
    document.getElementById('bridgeFee').textContent = (stats.bridgeFee * 100).toFixed(1) + '%';
    document.getElementById('activeTransfers').textContent = stats.activeTransfers;
    refreshBTCBridgeModeBadge();
}

async function refreshBTCBridgeModeBadge() {
    const badge = document.getElementById('btcBridgeModeBadge');
    if (!badge) return;

    try {
        const result = await api('/btc/diagnostics');
        const diagnostics = result.diagnostics || {};

        if (diagnostics.mode === 'real-node-rpc' && diagnostics.rpcConnected) {
            badge.textContent = 'Mode: Real Node';
            badge.className = 'bridge-mode-badge real';
            return;
        }

        if (diagnostics.mode === 'simulation') {
            badge.textContent = 'Mode: Simulation';
            badge.className = 'bridge-mode-badge simulation';
            return;
        }

        badge.textContent = 'Mode: Offline';
        badge.className = 'bridge-mode-badge offline';
    } catch (error) {
        badge.textContent = 'Mode: Offline';
        badge.className = 'bridge-mode-badge offline';
    }
}

function getBridgeHistory() {
    const address = document.getElementById('historyAddress').value;
    if (!address) {
        showOutput('bridgeHistory', 'Please enter an address', true);
        return;
    }

    if (!bitcoinBridge) {
        showOutput('bridgeHistory', 'Bridge not initialized', true);
        return;
    }

    const history = bitcoinBridge.transferHistory.filter(transfer => 
        transfer.type === 'bitcoin_to_quantum' ? true : 
        transfer.type === 'quantum_to_bitcoin' ? true : false
    );

    const historyDiv = document.getElementById('bridgeHistory');
    historyDiv.innerHTML = '';

    if (history.length === 0) {
        historyDiv.innerHTML = '<p>No transfer history found.</p>';
        return;
    }

    history.forEach(transfer => {
        const transferElement = document.createElement('div');
        transferElement.className = 'transaction-item';
        transferElement.innerHTML = `
            <div><strong>${transfer.type.replace('_', ' ').toUpperCase()}</strong></div>
            <div>Transfer ID: ${transfer.transferId}</div>
            <div>Amount: ${formatAmount(transfer.amount || transfer.unlockAmount)}</div>
            <div>Status: ${transfer.status}</div>
            <div>Time: ${new Date(transfer.timestamp).toLocaleString()}</div>
        `;
        historyDiv.appendChild(transferElement);
    });
}

async function createBTCWallet() {
    showLoading('btcWalletOutput');
    try {
        const result = await api('/btc/wallet/create', { method: 'POST', body: '{}' });
        const wallet = result.wallet || result;
        showOutput('btcWalletOutput',
            `BTC Wallet Created!\n` +
            `Address: ${wallet.address}\n` +
            `Private Key: ${wallet.privateKeyWIF || wallet.privateKey}\n` +
            `Network: ${wallet.network}`
        );
    } catch (error) {
        showOutput('btcWalletOutput', `Error: ${error.message}`, true);
    }
}

async function requestBTCFaucet() {
    const address = document.getElementById('btcFaucetAddress').value;
    if (!address) {
        showOutput('btcFaucetOutput', 'Enter a BTC address to fund', true);
        return;
    }
    showLoading('btcFaucetOutput');
    try {
        const result = await api('/btc/faucet', { method: 'POST', body: JSON.stringify({ address }) });
        showOutput('btcFaucetOutput', `BTC Faucet result:\n${JSON.stringify(result, null, 2)}`);
    } catch (error) {
        showOutput('btcFaucetOutput', `Error: ${error.message}`, true);
    }
}

async function sendRealBTC() {
    const address = document.getElementById('btcSendAddress').value;
    const amount = parseFloat(document.getElementById('btcSendAmount').value);
    if (!address || !amount) {
        showOutput('btcSendOutput', 'Enter a BTC address and amount', true);
        return;
    }
    showLoading('btcSendOutput');
    try {
        const result = await api('/btc/send-real', { method: 'POST', body: JSON.stringify({ address, amount }) });
        showOutput('btcSendOutput', `BTC Send result:\n${JSON.stringify(result, null, 2)}`);
    } catch (error) {
        showOutput('btcSendOutput', `Error: ${error.message}`, true);
    }
}

async function estimateBtcFromUsd() {
    const usdAmount = parseFloat(document.getElementById('btcUsdAmount').value);
    if (!usdAmount || usdAmount <= 0) {
        showOutput('btcSendOutput', 'Enter a valid USD amount to estimate BTC', true);
        return;
    }

    showLoading('btcSendOutput');

    try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
        if (!response.ok) {
            throw new Error(`Price fetch failed: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const btcPrice = parseFloat(data?.bitcoin?.usd);
        if (!btcPrice || btcPrice <= 0) {
            throw new Error('Invalid BTC price response');
        }

        const estimatedBtc = usdAmount / btcPrice;
        document.getElementById('btcSendAmount').value = estimatedBtc.toFixed(8);
        showOutput('btcSendOutput', `Estimated ${estimatedBtc.toFixed(8)} BTC for $${usdAmount.toFixed(2)}. BTC amount field updated.`, false);
    } catch (error) {
        showOutput('btcSendOutput', `Error estimating BTC: ${error.message}`, true);
    }
}

async function createETHWallet() {
    showLoading('ethWalletOutput');
    try {
        const result = await api('/eth/wallet/create', { method: 'POST', body: '{}' });
        const wallet = result.wallet || result;
        showOutput('ethWalletOutput',
            `ETH Wallet Created!\n` +
            `Address: ${wallet.address}\n` +
            `Private Key: ${wallet.privateKey}\n` +
            `Network: ${wallet.network}`
        );
    } catch (error) {
        showOutput('ethWalletOutput', `Error: ${error.message}`, true);
    }
}

async function requestETHFaucet() {
    const address = document.getElementById('ethFaucetAddress').value;
    if (!address) {
        showOutput('ethFaucetOutput', 'Enter an ETH address to fund', true);
        return;
    }
    showLoading('ethFaucetOutput');
    try {
        const result = await api('/eth/faucet', { method: 'POST', body: JSON.stringify({ address }) });
        showOutput('ethFaucetOutput', `ETH Faucet result:\n${JSON.stringify(result, null, 2)}`);
    } catch (error) {
        showOutput('ethFaucetOutput', `Error: ${error.message}`, true);
    }
}

async function createXRPWallet() {
    showLoading('xrpWalletOutput');
    try {
        const result = await api('/xrp/wallet/create', { method: 'POST', body: '{}' });
        const wallet = result.wallet || result;
        showOutput('xrpWalletOutput',
            `XRP Wallet Created!\n` +
            `Address: ${wallet.address}\n` +
            `Seed: ${wallet.seed}\n` +
            `Public Key: ${wallet.publicKey}`
        );
    } catch (error) {
        showOutput('xrpWalletOutput', `Error: ${error.message}`, true);
    }
}

async function requestXRPFaucet() {
    const address = document.getElementById('xrpFaucetAddress').value;
    if (!address) {
        showOutput('xrpFaucetOutput', 'Enter an XRP address to fund', true);
        return;
    }
    showLoading('xrpFaucetOutput');
    try {
        const result = await api('/xrp/faucet', { method: 'POST', body: JSON.stringify({ address }) });
        showOutput('xrpFaucetOutput', `XRP Faucet result:\n${JSON.stringify(result, null, 2)}`);
    } catch (error) {
        showOutput('xrpFaucetOutput', `Error: ${error.message}`, true);
    }
}

async function lockBTCToQuantum() {
    const fromAddress = document.getElementById('btcLockAddress').value;
    const recipient = document.getElementById('btcQuantumRecipient').value;
    const amount = parseFloat(document.getElementById('btcQuantumAmount').value);
    if (!fromAddress || !recipient || !amount) {
        showOutput('btcLockOutput', 'Enter a BTC address, quantum recipient, and BTC amount', true);
        return;
    }
    showLoading('btcLockOutput');
    try {
        const result = await api('/btc/lock-to-quantum', { method: 'POST', body: JSON.stringify({ fromAddress, btcAmount: amount, quantumRecipient: recipient }) });
        showOutput('btcLockOutput', `BTC Lock result:\n${JSON.stringify(result, null, 2)}`);
    } catch (error) {
        showOutput('btcLockOutput', `Error: ${error.message}`, true);
    }
}

function fillLock300BTC() {
    document.getElementById('btcQuantumAmount').value = 300;
    showOutput('btcLockOutput', 'Filled BTC lock amount to 300 BTC. Enter your BTC address and quantum recipient, then click Lock BTC to Quantum.', false);
}

async function lockETHToQuantum() {
    const fromAddress = document.getElementById('ethLockAddress').value;
    const recipient = document.getElementById('ethQuantumRecipient').value;
    const amount = parseFloat(document.getElementById('ethQuantumAmount').value);
    if (!fromAddress || !recipient || !amount) {
        showOutput('ethLockOutput', 'Enter an ETH address, quantum recipient, and ETH amount', true);
        return;
    }
    showLoading('ethLockOutput');
    try {
        const result = await api('/eth/lock-to-quantum', { method: 'POST', body: JSON.stringify({ fromAddress, ethAmount: amount, quantumRecipient: recipient }) });
        showOutput('ethLockOutput', `ETH Lock result:\n${JSON.stringify(result, null, 2)}`);
    } catch (error) {
        showOutput('ethLockOutput', `Error: ${error.message}`, true);
    }
}

async function lockXRPToQuantum() {
    const fromAddress = document.getElementById('xrpLockAddress').value;
    const recipient = document.getElementById('xrpQuantumRecipient').value;
    const amount = parseFloat(document.getElementById('xrpQuantumAmount').value);
    if (!fromAddress || !recipient || !amount) {
        showOutput('xrpLockOutput', 'Enter an XRP address, quantum recipient, and XRP amount', true);
        return;
    }
    showLoading('xrpLockOutput');
    try {
        const result = await api('/xrp/lock-to-quantum', { method: 'POST', body: JSON.stringify({ fromAddress, xrpAmount: amount, quantumRecipient: recipient }) });
        showOutput('xrpLockOutput', `XRP Lock result:\n${JSON.stringify(result, null, 2)}`);
    } catch (error) {
        showOutput('xrpLockOutput', `Error: ${error.message}`, true);
    }
}

// Consensus tab functions
function registerValidator() {
    const address = document.getElementById('validatorAddress').value;
    const publicKey = document.getElementById('validatorPubKey').value;
    const initialStake = parseFloat(document.getElementById('initialStake').value);

    if (!address || !publicKey || !initialStake) {
        showOutput('validatorOutput', 'Please fill in all fields', true);
        return;
    }

    if (initialStake < 1000) {
        showOutput('validatorOutput', 'Minimum stake is 1000 tokens', true);
        return;
    }

    if (!quantumConsensus) {
        showOutput('validatorOutput', 'Consensus not initialized', true);
        return;
    }

    showLoading('validatorOutput');

    try {
        const validator = quantumConsensus.registerValidator(address, publicKey, initialStake);
        
        showOutput('validatorOutput', 
            `Validator Registered Successfully!\n\n` +
            `Address: ${formatAddress(validator.address)}\n` +
            `Stake: ${formatAmount(validator.stake)} QTC\n` +
            `Reputation: ${validator.reputation}\n` +
            `Status: ${validator.isActive ? 'Active' : 'Inactive'}\n` +
            `Joined Epoch: ${validator.joinedEpoch}`
        );
        
        refreshValidators();
        refreshConsensusStats();
        updateDashboard();
        
    } catch (error) {
        showOutput('validatorOutput', `Error: ${error.message}`, true);
    }
}

function refreshConsensusStats() {
    if (!quantumConsensus) return;
    
    const stats = quantumConsensus.getConsensusStats();
    
    document.getElementById('currentEpoch').textContent = stats.currentEpoch;
    document.getElementById('activeValidators').textContent = stats.activeValidators;
    document.getElementById('totalStake').textContent = formatAmount(stats.totalStake);
    document.getElementById('networkHashRate').textContent = '1.2 TH/s'; // Simulated
}

function refreshValidators() {
    if (!quantumConsensus) return;
    
    const validatorsList = document.getElementById('validatorsList');
    validatorsList.innerHTML = '';
    
    if (quantumConsensus.validators.size === 0) {
        validatorsList.innerHTML = '<p>No validators registered yet.</p>';
        return;
    }
    
    quantumConsensus.validators.forEach((validator, address) => {
        const validatorElement = document.createElement('div');
        validatorElement.className = 'validator-item';
        validatorElement.innerHTML = `
            <div><strong>${formatAddress(validator.address)}</strong></div>
            <div>Stake: ${formatAmount(validator.stake)} QTC</div>
            <div>Reputation: ${validator.reputation}/100</div>
            <div>Status: ${validator.isActive ? '✅ Active' : '❌ Inactive'}</div>
            <div>Blocks Validated: ${validator.totalValidatedBlocks}</div>
            <div>Joined: Epoch ${validator.joinedEpoch}</div>
        `;
        validatorsList.appendChild(validatorElement);
    });
}

function createProposal() {
    const title = document.getElementById('proposalTitle').value;
    const description = document.getElementById('proposalDescription').value;
    const proposer = document.getElementById('proposerAddress').value;

    if (!title || !description || !proposer) {
        showOutput('proposalOutput', 'Please fill in all fields', true);
        return;
    }

    if (!quantumConsensus) {
        showOutput('proposalOutput', 'Consensus not initialized', true);
        return;
    }

    try {
        const proposal = quantumConsensus.createProposal(title, description, proposer);
        
        showOutput('proposalOutput', 
            `Governance Proposal Created!\n\n` +
            `Proposal ID: ${proposal.id}\n` +
            `Title: ${proposal.title}\n` +
            `Proposer: ${formatAddress(proposal.proposer)}\n` +
            `Status: ${proposal.status}\n` +
            `Created: ${new Date(proposal.createdAt).toLocaleString()}\n\n` +
            `Validators can now vote on this proposal.`
        );
        
    } catch (error) {
        showOutput('proposalOutput', `Error: ${error.message}`, true);
    }
}

// Auto-refresh functions
function startAutoRefresh() {
    setInterval(() => {
        updateDashboard();
        
        // Refresh current tab content
        const activeTab = document.querySelector('.tab.active');
        if (activeTab) {
            const tabName = activeTab.textContent.toLowerCase().split(' ')[1]; // Extract tab name
            switch(tabName) {
                case 'blockchain':
                    updateBlockchainVisual();
                    updateTransactionList();
                    break;
                case 'bridge':
                    refreshBridgeStats();
                    refreshBTCBridgeModeBadge();
                    break;
                case 'consensus':
                    refreshConsensusStats();
                    break;
            }
        }
    }, 10000); // Update every 10 seconds
}

// Initialize UI when system is ready
setTimeout(() => {
    if (quantumBlockchain) {
        updateDashboard();
        updateBlockchainVisual();
        updateTransactionList();
        updatePoolSelect();
        refreshBTCBridgeModeBadge();
        startAutoRefresh();
    }
}, 2000);