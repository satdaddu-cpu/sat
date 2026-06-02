# Quantum Blockchain Genesis — Developer Partner Guide

Welcome to the **Quantum Blockchain Genesis** project. This guide is for developers and partners building integrations, extensions, or alternative implementations on top of our quantum-enhanced blockchain.

---

## 📋 Quick Facts

| Property | Value |
|----------|-------|
| **Network** | Quantum Genesis (Chain ID: 1) |
| **Consensus** | Hybrid Proof-of-Stake + Quantum Verification |
| **Token** | QTC (Quantum Token Coin) |
| **Hard Cap** | 210,000,000 QTC |
| **Genesis Mint** | 42,000,000 QTC |
| **Block Time** | ~10 minutes |
| **Production Backend** | https://quantum-blockchain-genesis-production.up.railway.app |

---

## 🚀 Getting Started

### Prerequisites

```bash
Node.js 18+ (LTS recommended)
npm 9+
Git
Bitcoin RPC credentials (for mainnet bridge)
```

### Installation

```bash
# Clone repository
git clone https://github.com/Deluciferrral/quantum-blockchain-Genesis.git
cd quantum-blockchain-Genesis

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Start development server
npm start
```

**Server runs on:** `http://localhost:3000`

---

## 🏗️ Architecture Overview

### Core Components

```
src/
├── index.js                 # Express server & API endpoints
├── wallet/
│   ├── QuantumWallet.js    # BIP-39 wallet implementation
│   └── ...
├── blockchain/
│   ├── QuantumBlockchain.js # Core blockchain logic
│   ├── Block.js
│   └── Transaction.js
├── bitcoin/
│   └── BitcoinBridge.js    # Bitcoin ↔ Quantum bridge
├── defi/
│   ├── LiquidityPool.js
│   └── SwapEngine.js
├── consensus/
│   └── ProofOfStake.js
└── integrations/
    ├── eth/                # Ethereum bridge
    ├── xrp/                # XRP bridge
    └── ...
```

### Key Classes

**QuantumWallet**
- BIP-39 seed phrase support (12/24 words)
- Private key derivation (SHA-256 based)
- Address format: `qb1[32-hex-chars]`

**QuantumBlockchain**
- Maintains ledger of accounts & transactions
- Validates transactions with quantum signature
- Manages block mining & consensus

**BitcoinBridge**
- Locks Bitcoin → Mints QTC
- Burns QTC → Releases Bitcoin
- Mainnet RPC integration (BlockCypher/Infura/self-hosted)
- 0.1% bridge fee

---

## 🔌 API Reference

### Base URL
```
Production: https://quantum-blockchain-genesis-production.up.railway.app
Local Dev: http://localhost:3000
```

### Authentication
All requests use standard HTTP headers. No API key required for public endpoints.

---

## 💼 Wallet APIs

### Create New Wallet
```bash
POST /api/wallet/create
{}

Response:
{
  "address": "qb1...",
  "publicKey": "hex...",
  "balance": 0
}
```

### Import Wallet (Restore)
```bash
POST /api/wallet/import
{
  "seedPhrase": "abandon abandon ... (12-24 words)",
  "privateKey": "hex..." // OR seedPhrase, not both
}

Response:
{
  "success": true,
  "imported": true,
  "alreadyExists": false,
  "wallet": {
    "address": "qb1...",
    "publicKey": "hex...",
    "balance": 0
  }
}
```

### Check Balance
```bash
GET /api/wallet/{address}/balance

Response:
{
  "address": "qb1...",
  "balance": 1000
}
```

---

## 💸 Transaction APIs

### Send Transaction
```bash
POST /api/transaction/create
{
  "fromAddress": "qb1...",
  "toAddress": "qb1...",
  "amount": 100
}

Response:
{
  "success": true,
  "transactionHash": "hash...",
  "message": "Transaction added to pending pool",
  "miningEconomics": {
    "miningReward": 100,
    "requiredFeeRate": 0.018,
    ...
  }
}
```

### Get Transaction Status
```bash
GET /api/transaction/{txHash}

Response:
{
  "hash": "...",
  "status": "pending" | "confirmed",
  "block": 42,
  "confirmations": 10,
  ...
}
```

---

## 🌉 Bitcoin Bridge APIs

### Lock Bitcoin → Mint QTC
```bash
POST /api/bridge/lock-bitcoin
{
  "bitcoinTxHash": "64-char-hex",
  "amount": 0.001,  // in BTC
  "quantumRecipient": "qb1..."
}

Response:
{
  "success": true,
  "transferId": "uuid",
  "mintAmount": 0.0009999,  // 0.1% fee deducted
  "fee": 0.000001
}
```

### Burn QTC → Release Bitcoin
```bash
POST /api/bridge/burn-quantum
{
  "quantumSender": "qb1...",
  "amount": 1000,  // in QTC
  "bitcoinRecipient": "bc1q..."
}

Response:
{
  "success": true,
  "transferId": "uuid",
  "unlockAmount": 999.9,  // 0.1% fee deducted
  "bitcoinTxHash": "..."
}
```

### Bridge Status
```bash
GET /api/bridge/status

Response:
{
  "network": "mainnet",
  "genesisAddress": "bc1q...",
  "totalBtcLocked": 10.5,
  "totalQtcMinted": 10500,
  "mode": "real-node-rpc",
  "rpcProvider": "BlockCypher"
}
```

---

## 🏊 DeFi APIs

### Create Liquidity Pool
```bash
POST /api/defi/pool/create
{
  "tokenA": "QTC",
  "tokenB": "BTC",
  "amountA": 10000,
  "amountB": 1.5,
  "creatorAddress": "qb1..."
}

Response:
{
  "success": true,
  "poolId": "uuid",
  "poolAddress": "qb1...",
  "lpTokens": 3872.98
}
```

### Token Swap
```bash
POST /api/defi/swap
{
  "poolId": "uuid",
  "inputToken": "QTC",
  "inputAmount": 100,
  "minOutputAmount": 0.014,
  "swapperAddress": "qb1..."
}

Response:
{
  "success": true,
  "swapHash": "...",
  "outputAmount": 0.0148,
  "priceImpact": 0.02,
  "fee": 0.03
}
```

---

## ⚖️ Consensus & Validator APIs

### Register as Validator
```bash
POST /api/consensus/validator/register
{
  "validatorAddress": "qb1...",
  "publicKey": "hex...",
  "stakeAmount": 10000  // min 1000 QTC
}

Response:
{
  "success": true,
  "validatorId": "uuid",
  "status": "active",
  "stake": 10000,
  "epoch": 42
}
```

### Get Validator Info
```bash
GET /api/consensus/validator/{address}

Response:
{
  "address": "qb1...",
  "publicKey": "hex...",
  "stake": 10000,
  "status": "active",
  "blocksSigned": 1024,
  "rewardsPending": 450.25
}
```

### List All Validators
```bash
GET /api/consensus/validators

Response:
[
  {
    "address": "qb1...",
    "stake": 50000,
    "status": "active"
  },
  ...
]
```

---

## 🔐 Security Guidelines

### For Partners Integrating the Bridge

1. **Never log sensitive data**
   - Don't log private keys, seed phrases, or RPC credentials
   - Use structured logging for bridge events

2. **Validate all inputs**
   - Check Bitcoin transaction hash format (64 hex chars)
   - Validate addresses against mainnet standards
   - Verify amounts are positive numbers

3. **Rate limiting**
   - Implement rate limits on bridge endpoints (recommended: 10 req/min per IP)
   - Monitor for suspicious patterns (repeated failed attempts)

4. **HTTPS only**
   - Always use HTTPS for production
   - Set `Secure` flag on session cookies
   - Enable HSTS header

5. **Blockchain verification**
   - Verify Bitcoin confirmations (minimum 3 recommended)
   - Check transaction fee is reasonable
   - Validate bridge fee matches expected rate (0.1%)

### Environment Variables (Never commit!)

```env
# Bitcoin RPC
BITCOIN_NETWORK=mainnet
BITCOIN_USE_REAL_NODE=true
BITCOIN_RPC_URL=https://api.blockcypher.com/v1/btc/main
BITCOIN_RPC_USER=your-api-key
BITCOIN_RPC_PASSWORD=unused

# Bridge Configuration
BRIDGE_BITCOIN_ADDRESS=bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h
BITCOIN_MIN_CONFIRMATIONS=3
BITCOIN_ALLOW_SIMULATION_FALLBACK=false

# Server
NODE_ENV=production
PORT=3000
```

---

## 📦 Integration Patterns

### Pattern 1: Wallet-Only Integration
**Use case:** Display QTC balances without broadcasting

```javascript
const api = 'https://quantum-blockchain-genesis-production.up.railway.app';

// Create wallet
const wallet = await fetch(`${api}/api/wallet/create`).then(r => r.json());

// Check balance
const balance = await fetch(`${api}/api/wallet/${wallet.address}/balance`)
  .then(r => r.json());

console.log(`New wallet: ${wallet.address}, Balance: ${balance.balance} QTC`);
```

### Pattern 2: Bridge Integration
**Use case:** Enable Bitcoin ↔ QTC swaps in your app

```javascript
// User locks Bitcoin
const lock = await fetch(`${api}/api/bridge/lock-bitcoin`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    bitcoinTxHash: '0000...0001',
    amount: 0.1,  // BTC
    quantumRecipient: 'qb1...'
  })
}).then(r => r.json());

console.log(`Minted: ${lock.mintAmount} QTC (Fee: ${lock.fee} BTC)`);
```

### Pattern 3: DeFi Liquidity Provider
**Use case:** Provide liquidity, earn swap fees

```javascript
// Create pool: QTC/BTC at 100:1 ratio
const pool = await fetch(`${api}/api/defi/pool/create`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tokenA: 'QTC',
    tokenB: 'BTC',
    amountA: 10000,
    amountB: 100,
    creatorAddress: 'qb1...'
  })
}).then(r => r.json());

console.log(`Pool created: ${pool.poolAddress}, LP tokens: ${pool.lpTokens}`);
```

---

## 🧪 Testing & Development

### Run Unit Tests
```bash
npm test
```

### Run with Simulated Bitcoin (No RPC)
```bash
BITCOIN_NETWORK=regtest \
BITCOIN_USE_REAL_NODE=false \
npm start
```

### Test Bridge Endpoints Locally
```bash
# Terminal 1: Start server
npm start

# Terminal 2: Test wallet creation
curl -X POST http://localhost:3000/api/wallet/create \
  -H "Content-Type: application/json" \
  -d '{}'

# Test bridge lock (simulation mode)
curl -X POST http://localhost:3000/api/bridge/lock-bitcoin \
  -H "Content-Type: application/json" \
  -d '{
    "bitcoinTxHash": "0000000000000000000000000000000000000000000000000000000000000001",
    "amount": 0.001,
    "quantumRecipient": "qb1testaddress123"
  }'
```

---

## 📚 Code Examples

### Example: Quantum Wallet Creation (JavaScript)

```javascript
const QuantumWallet = require('./src/wallet/QuantumWallet');

// Generate new wallet
const wallet = QuantumWallet.generateNew();
console.log('Address:', wallet.address);
console.log('Seed:', wallet.seedPhrase);  // SAVE THIS SECURELY!

// Restore from seed
const restored = QuantumWallet.fromSeedPhrase(
  'abandon abandon abandon ... (12-24 words)'
);
console.log('Restored:', restored.address);

// Sign transaction
const tx = {
  fromAddress: wallet.address,
  toAddress: 'qb1target...',
  amount: 100,
  nonce: 1
};
const signed = wallet.signTransaction(tx);
console.log('Signature:', signed.signature);
```

### Example: Transaction Flow (Node.js)

```javascript
const axios = require('axios');

const API = 'https://quantum-blockchain-genesis-production.up.railway.app';

async function sendTransaction() {
  try {
    // 1. Create wallet
    const walletRes = await axios.post(`${API}/api/wallet/create`);
    const { address } = walletRes.data;
    
    // 2. Send transaction
    const txRes = await axios.post(`${API}/api/transaction/create`, {
      fromAddress: address,
      toAddress: 'qb1recipient...',
      amount: 50
    });
    
    const { transactionHash } = txRes.data;
    console.log('Transaction sent:', transactionHash);
    
    // 3. Check status (poll until confirmed)
    let confirmed = false;
    while (!confirmed) {
      const statusRes = await axios.get(
        `${API}/api/transaction/${transactionHash}`
      );
      if (statusRes.data.status === 'confirmed') {
        confirmed = true;
        console.log('Confirmed in block', statusRes.data.block);
      }
      await new Promise(r => setTimeout(r, 5000));  // Poll every 5s
    }
  } catch (error) {
    console.error('Error:', error.response?.data?.error);
  }
}

sendTransaction();
```

---

## 🤝 Contributing

### Development Workflow

1. **Fork & Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/quantum-blockchain-Genesis.git
   cd quantum-blockchain-Genesis
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Changes**
   - Follow existing code style (ES6, async/await)
   - Add tests for new features
   - Update docs

4. **Commit & Push**
   ```bash
   git add -A
   git commit -m "Add: describe your feature"
   git push origin feature/your-feature-name
   ```

5. **Create Pull Request**
   - Reference related issues
   - Describe changes clearly
   - Include test results

### Code Standards

- **Linting:** ESLint configured (run: `npm run lint`)
- **Formatting:** Use 2-space indentation
- **Async:** Always handle errors with try/catch
- **Comments:** Document complex logic & API changes
- **Tests:** Aim for >80% coverage

---

## 🚢 Deployment

### Deploy to Production (Railway)

```bash
# 1. Set environment variables in Railway dashboard
# BITCOIN_NETWORK, BITCOIN_USE_REAL_NODE, BITCOIN_RPC_* etc.

# 2. Push to main branch
git push origin main

# 3. Railway auto-deploys (2-3 minutes)
# Monitor at: https://railway.app/project/quantum-blockchain-genesis-production
```

### Check Production Status
```bash
curl https://quantum-blockchain-genesis-production.up.railway.app/api/wallet/create
```

---

## 📖 Documentation

- **[Mainnet Specification](docs/mainnet-launch-spec-v1.md)** — Network parameters
- **[Bridge Specification](docs/BRIDGE_SPECIFICATION.md)** — Cross-chain details
- **[Security Model](docs/SECURITY_MODEL.md)** — Threat model & mitigations
- **[Bitcoin Bridge Setup](BITCOIN_BRIDGE_SETUP.md)** — RPC configuration
- **[Validator Operations](docs/VALIDATOR_OPERATIONS.md)** — Running a validator

---

## 🐛 Troubleshooting

### "Connection refused" on localhost:3000
```bash
# Port already in use
lsof -i :3000  # Find process
kill -9 <PID>  # Kill process
npm start      # Restart
```

### Bitcoin RPC errors
```bash
# Verify RPC credentials
export BITCOIN_RPC_URL=...
export BITCOIN_RPC_USER=...
export BITCOIN_RPC_PASSWORD=...

# Test manually
curl -u $BITCOIN_RPC_USER:$BITCOIN_RPC_PASSWORD \
  -X POST $BITCOIN_RPC_URL/getblockcount
```

### Bridge transaction not confirming
- Wait for 3 Bitcoin block confirmations (~30 minutes)
- Check block explorer: https://blockchain.com/
- Verify amount meets minimum (0.001 BTC)

---

## 📞 Support & Community

- **Issues:** GitHub Issues for bug reports
- **Discussions:** GitHub Discussions for Q&A
- **Email:** neo0102me@gmail.com
- **Docs:** Full API docs at project repo

---

## 📜 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) file.

---

## 🎯 Roadmap

**Q2 2026**
- ✅ Bitcoin mainnet bridge (BlockCypher)
- ⏳ iOS Capacitor app launch
- ⏳ Ethereum bridge integration

**Q3 2026**
- ⏳ Validator recruitment (30-50 nodes)
- ⏳ DeFi governance token (DAO)
- ⏳ Cross-chain yield farming

**Q4 2026**
- ⏳ Quantum circuit verification (ZK proofs)
- ⏳ Layer 2 rollup integration
- ⏳ DEX v2 with concentrated liquidity

---

## 🙏 Acknowledgments

Built with ❤️ by the Quantum Genesis team.
Special thanks to all contributing developers and partners.

---

**Last Updated:** June 2, 2026
**Next Review:** August 1, 2026
