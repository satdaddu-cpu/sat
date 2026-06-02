# Bitcoin ↔ QTC Cross-Chain Bridge Setup

## Overview
Lock Bitcoin on mainnet, receive QTC on Quantum Blockchain. Burn QTC, release Bitcoin.

**Bridge Contract Address:** `qb144747c5d6facfb5bc30b9c47ca93a052854c2e6` (Genesis)

---

## Quick Setup

### 1. Get Bitcoin RPC Credentials

**Option A: Use BlockCypher (Easiest - Free)**
```bash
# Go to: https://www.blockcypher.com/
# Sign up → Get API key
export BITCOIN_RPC_URL="https://api.blockcypher.com/v1/btc/main"
export BITCOIN_RPC_USER="your-api-key"
export BITCOIN_RPC_PASSWORD="unused"
```

**Option B: Use Public Node**
```bash
export BITCOIN_RPC_URL="https://btc.blockscale.net"
# No auth required
```

**Option C: Self-hosted Bitcoin Core**
```bash
# Download: https://bitcoin.org/en/download
# Run: bitcoind -server -rpcuser=user -rpcpassword=pass -mainnet

export BITCOIN_RPC_URL="http://127.0.0.1:8332"
export BITCOIN_RPC_USER="user"
export BITCOIN_RPC_PASSWORD="pass"
```

### 2. Create `.env.production`

```env
# Bitcoin Configuration
BITCOIN_NETWORK=mainnet
BITCOIN_USE_REAL_NODE=true
BITCOIN_RPC_URL=https://api.blockcypher.com/v1/btc/main
BITCOIN_RPC_USER=your-blockcypher-api-key
BITCOIN_RPC_PASSWORD=unused
BITCOIN_MIN_CONFIRMATIONS=3
BITCOIN_ALLOW_SIMULATION_FALLBACK=false
BITCOIN_DISABLE_SIMULATION=false

# QTC Genesis Address (Bridge recipient)
BRIDGE_BITCOIN_ADDRESS=bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h
```

### 3. Deploy to Railway

```bash
git add .env.production
git commit -m "Enable Bitcoin mainnet bridge"
git push
# Railway auto-detects .env.production
```

### 4. Test Bridge

**Lock Bitcoin → Mint QTC:**
```bash
curl -X POST https://quantum-blockchain-genesis-production.up.railway.app/api/bridge/lock-bitcoin \
  -H "Content-Type: application/json" \
  -d '{
    "bitcoinAddress": "bc1q...",
    "amount": 0.1,
    "quantumAddress": "qb1..."
  }'
```

**Response:**
```json
{
  "success": true,
  "lockTx": "txid_here",
  "quantumAddress": "qb1...",
  "amount": 0.1,
  "qtcMinted": 100000,
  "bridgeFee": 100,
  "status": "pending_confirmations"
}
```

---

## Bridge Flow

### Bitcoin → QTC (Lock & Mint)
1. User sends BTC to `bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h`
2. Bridge monitors for 3 confirmations
3. Bridge mints QTC to user's quantum address
4. Fee: 0.1% deducted

### QTC → Bitcoin (Burn & Release)
1. User burns QTC on Quantum Blockchain
2. Bridge verifies burn transaction
3. Bitcoin released to user's address
4. Fee: 0.1% deducted

---

## Bridge Parameters

| Parameter | Value | Notes |
|-----------|-------|-------|
| Min Confirmations | 3 | Security requirement |
| Bridge Fee | 0.1% | On both directions |
| Genesis Bitcoin Address | `bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h` | Locked funds go here |
| Min BTC Transfer | 0.001 BTC | ~$50 at current prices |
| Max Daily Transfer | Unlimited | No limits enforced |

---

## Troubleshooting

**Error: "Bitcoin RPC not responding"**
- Verify RPC URL is correct
- Check API key is valid
- Ensure firewall allows outbound HTTPS

**Error: "Address format invalid"**
- Use bech32 format (`bc1...`) for mainnet
- Use `tb1...` for testnet
- Use `bcrt1...` for regtest

**Error: "Insufficient confirmations"**
- Wait for 3 Bitcoin blocks (~30 minutes)
- Check block explorer: https://blockchain.com/

---

## Security Checklist

- ✅ Use HTTPS RPC endpoint (not HTTP)
- ✅ Rotate RPC credentials regularly
- ✅ Monitor bridge balance
- ✅ Enable rate limiting (see SECURE_KEY_HANDLING.md)
- ✅ Audit bridge code before mainnet

---

## API Endpoints

**Lock Bitcoin:**
- `POST /api/bridge/lock-bitcoin`

**Release Bitcoin:**
- `POST /api/bridge/release-bitcoin`

**Bridge Status:**
- `GET /api/bridge/status`

**Check Transfer:**
- `GET /api/bridge/transfer/:txid`

---

## Next Steps

1. **Choose RPC Provider** (BlockCypher recommended for fast setup)
2. **Set Environment Variables** in Railway dashboard
3. **Deploy** with `git push`
4. **Test** with small amount (0.001 BTC)
5. **Monitor** bridge in production dashboard

