# 🔐 ZenGo Wallet Integration Guide - Quantum Blockchain Genesis

## 📱 Add Quantum Tokens to ZenGo

ZenGo is a non-custodial crypto wallet. Here's how to add Quantum tokens to it.

---

## 🚀 Quick Setup (2 Minutes)

### Step 1: Create Custom Network in ZenGo

1. Open **ZenGo** app
2. Tap **Settings** ⚙️
3. Go to **Networks** or **Add Custom Network**
4. Tap **+ Add Network**
5. Fill in:
   ```
   Network Name:        Quantum Genesis
   RPC URL:             http://localhost:3000 (or your server URL)
   Chain ID:            1337
   Currency Symbol:     QTC
   Currency Decimals:   18
   Block Explorer:      (optional)
   ```
6. Tap **Save** ✅

**Suggestion:** verify the network entry in ZenGo immediately after saving. If it does not connect, reopen settings and confirm the RPC URL matches your server.

### Step 2: Import Quantum Account to ZenGo

**Option A: Using Seed Phrase** (Recommended)
1. In **ZenGo**, tap **+ Add Account**
2. Select **Import Wallet**
3. Choose **Seed Phrase**
4. Enter your 12 or 24-word seed phrase
5. Select **Quantum Genesis** network
6. Done! 🎉

**Option B: Using Private Key**
1. In **ZenGo**, tap **+ Add Account**
2. Select **Import Wallet**
3. Choose **Private Key**
4. Paste private key from test account:
   ```
   0xC21D85e212790C24d4C8d17480983324c4D088FE
   ```
5. Select **Quantum Genesis** network
6. Done! 🎉

### Step 3: Add Quantum Tokens

1. In ZenGo, tap **+ Add Token** or **Import Token**
2. Search for **QTC** or enter:
   ```
   Contract Address: 0x1234567890123456789012345678901234567890
   Network: Quantum Genesis
   ```
3. Tap **Add Token**
4. You now have QTC tokens in ZenGo! 💰

---

## 🌐 Remote Connection (For Public Deployment)

If deployed on Railway/server:

### Update Network Settings

Replace `http://localhost:3000` with:

```
http://your-domain.railway.app
```

Example:
```
RPC URL: https://quantum-blockchain-genesis.railway.app
Chain ID: 1337
Symbol: QTC
```

**Suggestion:** after updating to the deployed RPC URL, test the network by checking balance or token visibility before adding more assets.

Then follow the same setup steps above.

---

## 📊 Available Quantum Tokens to Add

| Token | Address | Decimals | Network |
|-------|---------|----------|---------|
| QTC | 0x1... | 18 | Quantum Genesis |
| USDT | 0x2... | 6 | Quantum Genesis |
| USDC | 0x3... | 6 | Quantum Genesis |
| DAI | 0x4... | 18 | Quantum Genesis |
| ETH | 0x5... | 18 | Quantum Genesis |
| LINK | 0x6... | 18 | Quantum Genesis |
| AAVE | 0x7... | 18 | Quantum Genesis |

📝 **Note:** Get actual addresses from `/token-registry` endpoint

---

## 🔑 Test Account Details

**Primary Test Account:**
```
Seed Phrase: (from seed-phrase generation)
Private Key: fc6feb93b58f19c72602c4eb1be635a1c96800aaf4e41e6feba24bbc6ee9a0f1
Ethereum Address: 0x0f11b1f2ec1F72A3B6B1C69c4B67d0a360fa6708
Quantum Address: qb1edbaa7fc1ad2bb19c508a25fa459711893b42df
```

---

## 💱 What You Can Do with ZenGo + Quantum

✅ **Send/Receive QTC** between ZenGo wallets
✅ **Swap tokens** using our DeFi protocol (if enabled)
✅ **Bridge Bitcoin** to Quantum tokens
✅ **View balances** in real-time
✅ **Multi-chain support** (manage QTC + other networks)
✅ **Non-custodial** security (you control private keys)
✅ **Hardware wallet support** (if you use Ledger/Trezor)

---

## 🔐 Security Checklist

- ✅ Non-custodial: ZenGo never has your keys
- ✅ Seed phrase: 12/24 words recoverable
- ✅ Private keys: Only stored locally on your device
- ✅ Test network: Safe to experiment with
- ✅ No real funds: Use testnet tokens only
- ⚠️ Keep seed phrase secure: Write it down, store safely

---

## 🐛 Troubleshooting

### "Network not found"
→ Make sure RPC server is running: `node rpc-server.js`
→ Check correct RPC URL and Chain ID

### "Can't add token"
→ Verify token exists in registry
→ Check contract address format
→ Ensure network is selected correctly

### "No balance showing"
→ Token may not be minted for your address
→ Try sending QTC from dashboard first
→ Refresh wallet (pull down to refresh)

### "Transaction failed"
→ Check you have enough gas (QTC)
→ Verify recipient address format
→ Make sure network is correct

---

## 📱 Alternative: Use Web3 Wallet (MetaMask, TrustWallet)

If you prefer other wallets:

**MetaMask:**
- Desktop browser extension
- Same network settings as above

**TrustWallet:**
- Mobile app with similar setup
- Great DeFi support

**Coinbase Wallet:**
- Desktop + mobile
- Built-in token search

---

## 🔄 Syncing Between Wallets

If using both ZenGo and MetaMask:

1. Use same seed phrase in both
2. Import same account on both
3. Both will show same balance
4. Transactions visible on both

---

## 📊 Monitor Your Tokens

### In ZenGo:
- Portfolio view shows all token balances
- Transaction history by token
- Network/Gas fee details
- Token price (if connected to price feed)

### In Dashboard:
- Detailed blockchain view
- Real-time block mining
- Advanced transaction details
- Network statistics

---

## 🚀 Advanced: WalletConnect Integration

For desktop DeFi apps to connect to your ZenGo wallet:

Coming soon! We can add WalletConnect support to enable:
- Signing transactions from ZenGo
- Swap confirmations
- Smart contract interactions
- Multi-app support

---

## 💡 Tips & Tricks

**Tip 1: Multiple Accounts**
- Create multiple accounts from same seed phrase
- Different accounts, same keys
- Great for testing

**Tip 2: Custom Token Lists**
- Save frequently used tokens as favorites
- Quick access in send/receive
- Organize by network

**Tip 3: Transaction Monitoring**
- Check pending transactions
- View gas used
- Confirm blocks mined

**Tip 4: Backup Important**
- Write seed phrase on paper
- Store in safe place
- Don't share with anyone!

---

## 📚 Helpful Links

| Resource | Link |
|----------|------|
| ZenGo Official | https://zengo.com |
| ZenGo Support | https://zengo.zendesk.com |
| ZenGo Blog | https://zengo.com/blog |
| Our RPC Endpoint | http://localhost:8545 |
| Our Dashboard | http://localhost:3000 |

---

## 🎯 Next Steps

1. ✅ Download ZenGo (iOS/Android)
2. ✅ Create or import wallet
3. ✅ Add Quantum Genesis network
4. ✅ Import your account
5. ✅ Add QTC token
6. ✅ Start using! 🚀

---

## ❓ Questions?

Check these resources:
- METAMASK_GUIDE.md (similar setup)
- DASHBOARD_README.md (token info)
- Test RPC: `curl http://localhost:8545/health`
- View wallets: `curl http://localhost:8545/wallets`

---

**Happy trading! 🎉**
