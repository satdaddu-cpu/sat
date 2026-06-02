# 🌐 Complete Wallet Integration Guide - Quantum Blockchain Genesis

## 📱 Supported Wallets

We've set up integration guides for the top 3 mobile/wallet solutions:

---

## 🦊 Wallet Comparison

### **1. 🦊 Trust Wallet** (Recommended for Multi-Chain)

**Best For:** Multi-chain portfolio management, built-in DEX

**Features:**
- ✅ 70+ supported blockchains
- ✅ Built-in token swap (DEX)
- ✅ Hardware wallet support
- ✅ Non-custodial
- ✅ DApp browser
- ✅ NFT support
- ✅ Staking rewards

**Platforms:** iOS, Android

**Setup Time:** 2-3 minutes

**Perfect For:**
- Multi-chain users
- DeFi traders
- Portfolio managers
- NFT collectors

**Get Started:** `./setup-trustwallet.sh`

---

### **2. 🔐 ZenGo Wallet** (Recommended for Security)

**Best For:** Maximum security, seed-less recovery

**Features:**
- ✅ Threshold Cryptography (TSS)
- ✅ Seed-less recovery
- ✅ Social login support
- ✅ Multi-party computation
- ✅ Non-custodial
- ✅ Built-in DEX
- ✅ Biometric security

**Platforms:** iOS, Android

**Setup Time:** 2-3 minutes

**Perfect For:**
- Security-first users
- Beginners (easy recovery)
- Active traders
- DeFi enthusiasts

**Get Started:** `./setup-zengo.sh`

---

### **3. 🦊 MetaMask** (Recommended for Desktop)

**Best For:** Desktop/Browser extension, Ethereum ecosystem

**Features:**
- ✅ Browser extension (Chrome, Firefox, Edge)
- ✅ Hardware wallet support
- ✅ Custom RPC
- ✅ Non-custodial
- ✅ Token swap via aggregators
- ✅ NFT gallery
- ✅ dApp browser

**Platforms:** Desktop (extension), Mobile (companion app)

**Setup Time:** 2 minutes

**Perfect For:**
- Desktop users
- DeFi developers
- Ethereum-focused
- Web3 power users

**Get Started:** See [METAMASK_GUIDE.md](METAMASK_GUIDE.md)

---

## 📊 Feature Comparison Matrix

| Feature | Trust Wallet | ZenGo | MetaMask |
|---------|---|---|---|
| **Mobile** | ✅ iOS/Android | ✅ iOS/Android | ✅ Mobile |
| **Desktop** | ❌ No | ❌ No | ✅ Extension |
| **Multi-chain** | ✅ 70+ | ✅ Yes | ✅ Limited |
| **Built-in DEX** | ✅ Yes | ✅ Yes | ❌ No |
| **Hardware Wallet** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Seed Phrase** | ✅ Yes | ❌ Seed-less | ✅ Yes |
| **Non-custodial** | ✅ Yes | ✅ Yes | ✅ Yes |
| **DApp Browser** | ✅ Yes | ✅ Yes | ✅ Yes |
| **NFT Support** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Staking** | ✅ Yes | ✅ Yes | ✅ Limited |
| **Custom RPC** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Gas Control** | ✅ Advanced | ✅ Yes | ✅ Yes |
| **Social Recovery** | ❌ No | ✅ Yes | ❌ No |
| **Watch-only** | ✅ Yes | ✅ Yes | ✅ Yes |

---

## 🎯 Choose Your Wallet

### "I want maximum security"
→ **Use ZenGo** (Threshold Cryptography)

### "I want multi-chain support"
→ **Use Trust Wallet** (70+ networks)

### "I want desktop + mobile"
→ **Use MetaMask** (browser extension)

### "I want built-in trading"
→ **Use Trust Wallet or ZenGo** (both have DEX)

### "I'm a developer"
→ **Use MetaMask** (best for dApp testing)

### "I want the easiest setup"
→ **Use ZenGo** (social login option)

---

## 🚀 Quick Setup Commands

```bash
# Trust Wallet
./setup-trustwallet.sh

# ZenGo
./setup-zengo.sh

# MetaMask
See METAMASK_GUIDE.md
```

---

## 📦 Available Tokens (18 Total)

All wallets support these Quantum tokens:

**Stablecoins:**
- USDT, USDC, DAI

**Layer 1:**
- ETH, BTC

**Wrapped:**
- WETH, WBTC

**DeFi:**
- LINK, UNI, AAVE, CRV, MKR

**Layer 2:**
- MATIC, ARB, OP

**Staking:**
- LDO, stETH

**Native:**
- QTC

---

## 🔐 Security Features Across Wallets

### Trust Wallet
- ✅ Private keys stored locally
- ✅ Seed phrase backup
- ✅ PIN protection
- ✅ Biometric lock (Face ID/Touch ID)
- ✅ Open-source code

### ZenGo
- ✅ Threshold Cryptography (no seed phrase stored)
- ✅ Social recovery option
- ✅ Multi-party computation
- ✅ Biometric lock
- ✅ Regular security audits

### MetaMask
- ✅ Private keys stored locally
- ✅ Seed phrase backup
- ✅ Hardware wallet support
- ✅ Password encryption
- ✅ Open-source code

---

## 💡 Setup Tips for Each Wallet

### Trust Wallet Tips
1. **Enable Security:** PIN + Biometric lock
2. **Backup Seed:** Write it down offline
3. **Hide Private Keys:** Use security settings
4. **Verify Addresses:** Copy/paste, don't type
5. **Test First:** Use testnet tokens

### ZenGo Tips
1. **Enable Biometric:** For daily use
2. **Link Recovery:** Social recovery setup
3. **Backup Codes:** Save recovery codes
4. **Secure PIN:** Use strong PIN
5. **Test Recovery:** Try recovery flow

### MetaMask Tips
1. **Store Seed Phrase:** Offline backup
2. **Enable Hardware:** Use Ledger/Trezor
3. **Custom RPCs:** Test thoroughly
4. **Verify Addresses:** Use blockscout
5. **Test Transactions:** Start small

---

## 🌐 Network Configuration

**All wallets use same network settings:**

```
Network Name:     Quantum Genesis
RPC URL:          http://localhost:3000 (or your deployed URL)
Chain ID:         1337
Symbol:           QTC
Decimals:         18
```

**Suggestions for each network flow point:**
- **RPC URL:** Use `http://localhost:3000` for local development and your deployed Railway URL for live access.
- **Chain ID:** Make sure it is set to `1337` in both wallet and server settings.
- **Symbol:** Use `QTC` so the wallet labels token balances correctly.
- **Decimals:** Keep `18` so amounts display as expected.
- If the network does not connect, refresh your wallet app and re-open the network settings before retrying.

---

## 📊 RPC Endpoints

### Local Development
```
http://localhost:3000
http://localhost:8545 (RPC)
```

### Railway Deployment
```
https://quantum-blockchain-genesis.railway.app
```

---

## 🔄 Transferring Between Wallets

If you use multiple wallets:

1. **Export private key** from one wallet
2. **Import into** another wallet
3. Both wallets show same address
4. Balances sync automatically
5. Transactions visible in both

⚠️ **Important:** Only use one wallet at a time with that account

---

## 🐛 Common Issues & Solutions

### "Network not connecting"
→ Check RPC URL is correct
→ Verify server is running
→ Check firewall settings

### "Custom token not showing"
→ Refresh wallet (pull down)
→ Verify contract address
→ Check network selection
→ Try re-adding token

### "Transaction failed"
→ Check sufficient balance
→ Verify recipient address
→ Check gas fees
→ Verify network is correct

### "Can't import account"
→ Check seed phrase (12 or 24 words)
→ Verify private key format
→ Try different import method
→ Ensure network is available

---

## 📚 Setup Files

| File | Wallet | Size | Type |
|------|--------|------|------|
| `METAMASK_GUIDE.md` | MetaMask | 4.3 KB | Guide |
| `ZENGO_INTEGRATION.md` | ZenGo | 6.3 KB | Guide |
| `TRUSTWALLET_INTEGRATION.md` | Trust Wallet | 7.1 KB | Guide |
| `setup-zengo.sh` | ZenGo | 11 KB | Script |
| `setup-trustwallet.sh` | Trust Wallet | 10.5 KB | Script |
| `quantum-token-list.json` | All | 6.3 KB | Token List |

---

## 🎯 Next Steps by Wallet

### Trust Wallet
```bash
./setup-trustwallet.sh
```

### ZenGo
```bash
./setup-zengo.sh
```

### MetaMask
1. See METAMASK_GUIDE.md
2. Run test: `node test-metamask-connection.js`

---

## 💬 Support Resources

**Trust Wallet:**
- https://support.trustwallet.com
- https://discord.gg/trustwallet

**ZenGo:**
- https://zengo.zendesk.com
- https://discord.gg/zengo

**MetaMask:**
- https://support.metamask.io
- https://community.metamask.io

---

## 🚀 Production Deployment

When deploying to Railway:

1. Update RPC URLs to your deployment URL
2. Share deployment URL with wallet setup scripts
3. Users add network with your URL
4. Everything works remotely!

---

## 🎉 You're Ready!

Choose your wallet and run the setup script:

```bash
# Option 1: Multi-chain portfolio
./setup-trustwallet.sh

# Option 2: Maximum security  
./setup-zengo.sh

# Option 3: Desktop power user
See METAMASK_GUIDE.md
```

**Happy trading! 🚀**
