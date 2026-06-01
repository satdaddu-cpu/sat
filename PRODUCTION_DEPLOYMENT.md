# 🚀 Production Deployment Guide

## Overview

This guide helps you deploy Quantum Blockchain Genesis in production with **real Bitcoin node integration** instead of simulation mode.

---

## 📋 Prerequisites

### 1. Bitcoin Core Node
You need a running Bitcoin node. Choose one:

#### Option A: Full Bitcoin Node (Recommended)
```bash
# Install Bitcoin Core
# Linux (Ubuntu/Debian)
sudo apt-get update && sudo apt-get install bitcoin-core

# macOS
brew install bitcoin

# Or download from: https://bitcoin.org/en/download
```

#### Option B: Quick Setup with Docker
```bash
docker run -d \
  --name bitcoin \
  -p 8332:8332 \
  -p 8333:8333 \
  -v bitcoin-data:/home/bitcoin/.bitcoin \
  btcpayserver/bitcoin:24.0 \
  -server -mainnet -rpcuser=bitcoinrpc -rpcpassword=securepass123
```

#### Option C: Testnet for Development
```bash
# Use testnet instead of mainnet (safer for testing)
bitcoind -server -testnet -rpcuser=bitcoinrpc -rpcpassword=securepass123
```

---

## 🔧 Configuration

### 1. Update Environment Variables

Edit `.env.production`:

```bash
# Bitcoin Bridge Configuration
BITCOIN_USE_REAL_NODE=true          # Enable real Bitcoin mode
BITCOIN_NETWORK=mainnet             # 'mainnet' or 'testnet'
BITCOIN_RPC_URL=http://127.0.0.1:8332
BITCOIN_RPC_USER=bitcoinrpc
BITCOIN_RPC_PASSWORD=your_secure_password
BITCOIN_MIN_CONFIRMATIONS=3         # Wait for 3 confirmations
BITCOIN_ALLOW_SIMULATION_FALLBACK=false
```

### 2. Bitcoin Core Configuration

Add to `~/.bitcoin/bitcoin.conf`:

```ini
# Server
server=1
daemon=1

# RPC Settings
rpcuser=bitcoinrpc
rpcpassword=your_secure_password
rpcallowip=127.0.0.1
rpcport=8332

# Network
# mainnet (default) or testnet
# testnet=1

# Performance
txindex=1
blockfilter=basic
```

### 3. Start Bitcoin Node

```bash
# Start Bitcoin daemon
bitcoind

# Verify it's running
bitcoin-cli -rpcuser=bitcoinrpc -rpcpassword=your_password getblockchaininfo

# Watch sync progress
bitcoin-cli getblockchaininfo | grep "blocks\|headers"
```

---

## 🚀 Deployment Steps

### Step 1: Install Dependencies
```bash
cd /home/mon/quantum-blockchain-Genesis
npm install --production
```

### Step 2: Make Scripts Executable
```bash
chmod +x start-production.sh
chmod +x start-dashboard.sh
```

### Step 3: Start Production Environment
```bash
# Option A: Quick start (all-in-one)
./start-production.sh

# Option B: Manual start (individual services)
NODE_ENV=production node src/index.js &      # API Server (port 3000)
NODE_ENV=production node rpc-server.js &     # RPC Server (port 8545)
```

### Step 4: Verify Services

```bash
# Check API Server
curl http://localhost:3000/api/blockchain/info | jq .

# Check RPC Server  
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"web3_clientVersion","params":[],"id":1}'

# Check Bitcoin Connection
bitcoin-cli getblockchaininfo
```

---

## 🔗 Bitcoin Bridge Features (Production)

When running with real Bitcoin node:

✅ **Lock Bitcoin**
- Send real BTC to the genesis address
- 3+ confirmation requirement
- 0.1% bridge fee

✅ **Mint Quantum Tokens**
- 1 BTC = 10,000 QTC (configurable)
- Instant minting after confirmations
- Irreversible transfers

✅ **Burn & Unlock**
- Burn QTC to reclaim BTC
- 5 BTC minimum unlock amount
- Security processing delay

✅ **Bridge Statistics**
- Total locked BTC
- Circulating QTC
- Transaction history
- Fee calculations

---

## 📊 Monitoring Production

### Real-time Logs
```bash
# API Server logs
tail -f logs/api.log

# RPC Server logs  
tail -f logs/rpc.log

# Bitcoin node
bitcoin-cli getblockcount        # Current block height
bitcoin-cli getdifficulty        # Current difficulty
bitcoin-cli getmempoolinfo       # Pending transactions
```

### Dashboard
- **URL**: http://localhost:3000
- Shows live blockchain stats
- Bitcoin bridge status
- Liquidity pool information
- Transaction history

### Blockchain Health
```bash
# Verify blockchain
curl http://localhost:3000/api/blockchain/info?validate=true | jq '.isValid'

# Check bridge stats
curl http://localhost:3000/api/bridge/stats | jq .

# View all pools
curl http://localhost:3000/api/defi/pools | jq .
```

---

## ⚠️ Production Security

### 1. Secure RPC Credentials
```bash
# Generate strong password (25+ chars)
openssl rand -base64 30

# Update in .env.production
BITCOIN_RPC_PASSWORD=your_very_secure_password_here
```

### 2. Firewall Rules
```bash
# Only allow localhost RPC connections (recommended)
# In bitcoin.conf: rpcallowip=127.0.0.1

# For remote access (be cautious!):
# Enable only for trusted IPs
rpcallowip=192.168.1.100
```

### 3. Use Testnet First
```bash
# Test on Bitcoin testnet before mainnet
# Update .env.production:
BITCOIN_NETWORK=testnet
```

### 4. Rate Limiting
Implement rate limiting on API endpoints:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## 🔄 Failover & Backup

### Automatic Fallback
```bash
# Enable simulation mode if Bitcoin connection fails
BITCOIN_ALLOW_SIMULATION_FALLBACK=true
```

### Bitcoin Data Backup
```bash
# Backup blockchain data
tar -czf bitcoin-backup.tar.gz ~/.bitcoin/blocks ~/.bitcoin/chainstate

# Restore
tar -xzf bitcoin-backup.tar.gz -C ~/
```

---

## 📞 Troubleshooting

### Bitcoin Node Won't Connect
```bash
# Check Bitcoin is running
bitcoin-cli -rpcuser=bitcoinrpc -rpcpassword=PASS getblockchaininfo

# Check RPC port is open
netstat -an | grep 8332

# Check credentials match bitcoin.conf
```

### Bitcoin Sync Too Slow
```bash
# Increase sync speed (use SSD!)
bitcoind -server -maxconnections=125 -banscore=0

# Check peers
bitcoin-cli getpeerinfo | wc -l
```

### Bridge Not Working
```bash
# Test Bitcoin RPC directly
curl -X POST http://127.0.0.1:8332 \
  -u bitcoinrpc:PASS \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"1.0","id":"1","method":"getblockchaininfo","params":[]}'

# Check error logs
tail -f logs/api.log | grep -i bitcoin
```

### Production Build Issues
```bash
# Rebuild native modules
npm rebuild

# Clear cache
rm -rf node_modules
npm install --production

# Check Node version (need v14+)
node --version
```

---

## 📈 Performance Tuning

### Bitcoin Node Optimization
```ini
# In bitcoin.conf for faster sync
server=1
maxconnections=128
dbcache=3000
par=8
checkblocks=0
checklevel=0
```

### Node.js Optimization
```bash
# Run with increased memory
node --max-old-space-size=4096 src/index.js

# Use PM2 for process management
npm install -g pm2
pm2 start src/index.js --name "quantum-blockchain" --instances 2
```

---

## 🎯 Next Steps

1. **Bitcoin Setup**: Follow steps 1-3 above
2. **Test Configuration**: Run `./start-production.sh`
3. **Monitor Dashboard**: Visit http://localhost:3000
4. **Test Bridge**: Send test BTC from dashboard
5. **Production Ready**: Deploy to production servers

---

## 📚 Additional Resources

- [Bitcoin Core Documentation](https://bitcoin.org/en/developer-documentation)
- [Bitcoin RPC API Reference](https://developer.bitcoin.org/reference/rpc/)
- [Quantum Blockchain API Docs](./API_REFERENCE.md)
- [Security Best Practices](./SECURITY.md)

---

**Last Updated**: May 31, 2026
**Status**: Production Ready ✅
