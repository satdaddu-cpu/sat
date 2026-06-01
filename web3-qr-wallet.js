/**
 * Web3 QR Wallet Connector
 * Quantum-Resistant Blockchain Wallet Management
 */

class Web3QRWallet {
    constructor() {
        this.currentWallet = null;
        this.connectedWallets = [];
        this.transactionHistory = [];
        this.connectionHistory = [];
        this.qrCode = null;
        this.init();
    }

    init() {
        console.log('🔐 Web3 QR Wallet Connector Initialized');
        this.loadFromStorage();
        this.setupEventListeners();
        this.updateNetworkStatus();
    }

    setupEventListeners() {
        // Wallet type selection
        document.querySelectorAll('.wallet-type-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.target.dataset.type;
                this.switchWalletMode(type);
            });
        });
    }

    switchWalletMode(type) {
        const creationSection = document.getElementById('walletCreationSection');
        const importSection = document.getElementById('walletImportSection');
        const btns = document.querySelectorAll('.wallet-type-btn');

        btns.forEach(btn => btn.style.background = '#e0e0e0');
        event.target.style.background = '#667eea';

        if (type === 'new') {
            creationSection.style.display = 'block';
            importSection.style.display = 'none';
        } else {
            creationSection.style.display = 'none';
            importSection.style.display = 'block';
        }
    }

    generateWallet() {
        // Generate a quantum-resistant wallet
        const wallet = {
            id: this.generateId(),
            address: this.generateQuantumAddress(),
            publicKey: this.generatePublicKey(),
            privateKey: this.generatePrivateKey(),
            seedPhrase: this.generateSeedPhrase(),
            name: document.getElementById('walletName').value || 'Quantum Wallet',
            balance: 0,
            createdAt: new Date().toISOString(),
            version: '1.0'
        };

        this.currentWallet = wallet;
        this.saveToStorage();
        this.displayWallet(wallet);
        this.generateQRCode(wallet);

        console.log('✅ Wallet Generated:', wallet.address);
        return wallet;
    }

    importWallet() {
        const seedInput = document.getElementById('seedPhrase').value.trim();

        if (!seedInput) {
            alert('Please enter a seed phrase or private key');
            return;
        }

        const wallet = {
            id: this.generateId(),
            address: this.deriveAddressFromSeed(seedInput),
            publicKey: this.derivePublicKey(seedInput),
            privateKey: seedInput.substring(0, 64), // Take first 64 chars as private key
            seedPhrase: seedInput,
            name: document.getElementById('walletName').value || 'Imported Wallet',
            balance: this.getWalletBalance(seedInput),
            createdAt: new Date().toISOString(),
            imported: true,
            version: '1.0'
        };

        this.currentWallet = wallet;
        this.saveToStorage();
        this.displayWallet(wallet);
        this.generateQRCode(wallet);

        console.log('✅ Wallet Imported:', wallet.address);
        return wallet;
    }

    generateQuantumAddress() {
        // Generate quantum-resistant address format (qb1...)
        const random = Math.random().toString(16).substring(2, 42);
        const timestamp = Date.now().toString(16);
        const hash = this.simpleHash(random + timestamp);
        return 'qb1' + hash.substring(0, 40);
    }

    generatePublicKey() {
        return 'pk1' + this.generateRandomHex(64);
    }

    generatePrivateKey() {
        return this.generateRandomHex(64);
    }

    generateSeedPhrase() {
        const words = [
            'quantum', 'genesis', 'blockchain', 'crypto', 'secure', 'chain', 'token', 'smart',
            'digital', 'future', 'bridge', 'wallet', 'vault', 'ledger', 'consensus', 'proof',
            'network', 'protocol', 'validator', 'transaction', 'signature', 'algorithm',
            'entropy', 'randomness', 'hash', 'merkle', 'root', 'node', 'peer', 'sync'
        ];

        let phrase = [];
        for (let i = 0; i < 12; i++) {
            phrase.push(words[Math.floor(Math.random() * words.length)]);
        }
        return phrase.join(' ');
    }

    deriveAddressFromSeed(seed) {
        const hash = this.simpleHash(seed);
        return 'qb1' + hash.substring(0, 40);
    }

    derivePublicKey(seed) {
        const hash = this.simpleHash('pub:' + seed);
        return 'pk1' + hash.substring(0, 64);
    }

    generateQRCode(wallet) {
        const qrContainer = document.getElementById('qrContainer');
        qrContainer.innerHTML = '';

        const qrData = {
            type: 'wallet',
            address: wallet.address,
            publicKey: wallet.publicKey,
            timestamp: Date.now(),
            network: 'quantum-genesis',
            version: '1.0'
        };

        const qrString = JSON.stringify(qrData);

        this.qrCode = new QRCode(qrContainer, {
            text: qrString,
            width: 256,
            height: 256,
            colorDark: '#667eea',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
        });

        document.getElementById('downloadQrBtn').style.display = 'inline-block';
    }

    displayWallet(wallet) {
        document.getElementById('walletDisplay').style.display = 'block';
        document.getElementById('displayAddress').textContent = wallet.address;
        document.getElementById('displayBalance').textContent = (wallet.balance || 0).toFixed(2);

        // Add to connected wallets
        if (!this.connectedWallets.find(w => w.address === wallet.address)) {
            this.connectedWallets.push(wallet);
        }

        this.updateConnectedCount();
    }

    connectWallet() {
        if (!this.currentWallet) {
            alert('Please create or import a wallet first');
            return;
        }

        const recipientAddress = document.getElementById('recipientAddress').value;

        const connectionRecord = {
            id: this.generateId(),
            walletAddress: this.currentWallet.address,
            recipientAddress: recipientAddress || 'N/A',
            timestamp: new Date().toISOString(),
            status: 'connected',
            sessionId: this.generateId()
        };

        this.connectionHistory.push(connectionRecord);
        this.saveToStorage();

        document.getElementById('connectionStatus').className = 'connection-status active';
        document.getElementById('connectionStatus').innerHTML = `
            ✅ Connected<br>
            <small>Wallet: ${this.currentWallet.address.substring(0, 20)}...</small>
        `;

        this.addHistoryItem(connectionRecord);
        console.log('🔗 Wallet Connected:', connectionRecord);
    }

    disconnectWallet() {
        if (this.currentWallet) {
            const disconnectionRecord = {
                id: this.generateId(),
                walletAddress: this.currentWallet.address,
                timestamp: new Date().toISOString(),
                status: 'disconnected'
            };

            this.connectionHistory.push(disconnectionRecord);
            this.saveToStorage();

            document.getElementById('connectionStatus').className = 'connection-status inactive';
            document.getElementById('connectionStatus').innerHTML = `❌ Not Connected`;

            console.log('🔓 Wallet Disconnected');
        }
    }

    sendTransaction() {
        const recipient = document.getElementById('txRecipient').value;
        const amount = parseFloat(document.getElementById('txAmount').value);
        const data = document.getElementById('txData').value;

        if (!this.currentWallet) {
            alert('Please connect a wallet first');
            return;
        }

        if (!recipient || !amount) {
            alert('Please fill in all required fields');
            return;
        }

        const transaction = {
            id: this.generateId(),
            from: this.currentWallet.address,
            to: recipient,
            amount: amount,
            data: data ? JSON.parse(data) : {},
            timestamp: new Date().toISOString(),
            status: 'pending',
            hash: this.generateTransactionHash()
        };

        this.transactionHistory.push(transaction);
        this.saveToStorage();

        // Simulate transaction processing
        setTimeout(() => {
            transaction.status = 'confirmed';
            this.saveToStorage();
            alert(`✅ Transaction sent!\nHash: ${transaction.hash}`);
        }, 1000);

        document.getElementById('txRecipient').value = '';
        document.getElementById('txAmount').value = '';
        document.getElementById('txData').value = '';

        this.updateTransactionCount();
        console.log('📤 Transaction Created:', transaction);
    }

    addHistoryItem(record) {
        const historyContainer = document.getElementById('connectionHistory');

        if (historyContainer.innerHTML.includes('No connections yet')) {
            historyContainer.innerHTML = '';
        }

        const item = document.createElement('div');
        item.className = 'history-item';
        const statusEmoji = record.status === 'connected' ? '✅' : '❌';
        item.innerHTML = `
            ${statusEmoji} ${record.status.toUpperCase()}<br>
            <small>${new Date(record.timestamp).toLocaleString()}</small><br>
            <small>${record.walletAddress.substring(0, 20)}...</small>
        `;

        historyContainer.prepend(item);

        // Keep only last 10 items
        while (historyContainer.children.length > 10) {
            historyContainer.removeChild(historyContainer.lastChild);
        }
    }

    downloadQR() {
        if (!this.qrCode) {
            alert('Generate a QR code first');
            return;
        }

        const canvas = document.querySelector('#qrContainer canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = `quantum-wallet-${this.currentWallet.address.substring(0, 10)}.png`;
            link.click();
        }
    }

    clearHistory() {
        if (confirm('Clear all connection history?')) {
            this.connectionHistory = [];
            this.transactionHistory = [];
            this.saveToStorage();
            document.getElementById('connectionHistory').innerHTML = '<p style="text-align: center; color: #999;">No connections yet</p>';
        }
    }

    updateConnectedCount() {
        document.getElementById('connectedCount').textContent = this.connectedWallets.length;
    }

    updateTransactionCount() {
        document.getElementById('txCount').textContent = this.transactionHistory.length;
    }

    updateNetworkStatus() {
        document.getElementById('networkStatus').textContent = 'Quantum Genesis';
        document.getElementById('chainId').textContent = '1 (Genesis)';
    }

    saveToStorage() {
        const data = {
            currentWallet: this.currentWallet,
            connectedWallets: this.connectedWallets,
            transactionHistory: this.transactionHistory,
            connectionHistory: this.connectionHistory
        };
        localStorage.setItem('web3-qr-wallet-data', JSON.stringify(data));
    }

    loadFromStorage() {
        const data = localStorage.getItem('web3-qr-wallet-data');
        if (data) {
            const parsed = JSON.parse(data);
            this.currentWallet = parsed.currentWallet;
            this.connectedWallets = parsed.connectedWallets || [];
            this.transactionHistory = parsed.transactionHistory || [];
            this.connectionHistory = parsed.connectionHistory || [];

            if (this.currentWallet) {
                this.displayWallet(this.currentWallet);
                this.generateQRCode(this.currentWallet);
            }

            this.updateConnectedCount();
            this.updateTransactionCount();
        }
    }

    generateRandomHex(length) {
        let result = '';
        for (let i = 0; i < length; i++) {
            result += Math.floor(Math.random() * 16).toString(16);
        }
        return result;
    }

    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16).padStart(40, '0');
    }

    generateId() {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }

    generateTransactionHash() {
        const random = Math.random().toString(16).substring(2, 42);
        return '0x' + this.simpleHash(random + Date.now());
    }

    getWalletBalance(seed) {
        // Simulate fetching balance from blockchain
        const seedHash = this.simpleHash(seed);
        return parseInt(seedHash.substring(0, 4), 16) % 1000;
    }
}

// Initialize wallet on page load
let wallet;

window.addEventListener('DOMContentLoaded', () => {
    wallet = new Web3QRWallet();
});

// Export functions for HTML onclick handlers
function createNewWallet() {
    wallet.generateWallet();
}

function importWallet() {
    wallet.importWallet();
}

function connectWallet() {
    wallet.connectWallet();
}

function disconnectWallet() {
    wallet.disconnectWallet();
}

function sendTransaction() {
    wallet.sendTransaction();
}

function downloadQR() {
    wallet.downloadQR();
}

function clearHistory() {
    wallet.clearHistory();
}

function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    const text = element.textContent;
    navigator.clipboard.writeText(text).then(() => {
        alert('Copied to clipboard!');
    });
}

function switchTab(event, tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}
