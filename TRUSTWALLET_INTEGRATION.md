# 🦊 TrustWallet Integration Guide - Quantum Blockchain Genesis

## 📱 Add Quantum Tokens to Trust Wallet

Trust Wallet is a secure, non-custodial mobile wallet. Here's how to add Quantum tokens to it.

---

## 🚀 Quick Setup (2 Minutes)

### Step 1: Create Custom Network in Trust Wallet

1. Open **Trust Wallet** app
2. Tap the **Settings** icon (⚙️ bottom right)
3. Go to **Networks**
4. Tap **+** to add a new network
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

**Suggestion:** verify the RPC URL and chain ID immediately after save. If the network fails to connect, re-open the network settings and confirm `RPC URL` is correct.

### Step 2: Import Quantum Account to Trust Wallet

**Option A: Using Seed Phrase** (Recommended)
1. In **Trust Wallet**, tap **Settings** ⚙️
2. Select **Wallets**
3. Tap **+ Import Wallet**
4. Select **Seed Phrase**
5. Enter your 12 or 24-word seed phrase
6. Select **Quantum** as the blockchain (or scroll to find it)
7. Done! 🎉

**Option B: Using Private Key**
1. In **Trust Wallet**, tap **Settings** ⚙️
2. Select **Wallets**
3. Tap **+ Import Wallet**
4. Select **Private Key**
5. Paste private key:
   ```
   0xC21D85e212790C24d4C8d17480983324c4D088FE
   ```
6. Tap **Import**
7. Done! 🎉

### Step 3: Add Quantum Tokens

1. In Trust Wallet, tap the **+** icon (top right)
2. Search for **QTC** or tap **Search**
3. If not found, tap **Custom Token**
4. Enter:
   ```
   Network: Quantum Genesis
   Contract Address: 0x1000000000000000000000000000000000000000
   Name: Quantum Token
   Symbol: QTC
   Decimals: 18
   ```
5. Tap **Save**
6. Repeat for USDT, USDC, DAI, etc.
7. You now have QTC tokens in Trust Wallet! 💰

---

## 🌐 Remote Connection (Railway Deployment)

If deployed on Railway/server:

### Update Network Settings

Replace `http://localhost:3000` with:

```
https://quantum-blockchain-genesis.railway.app
```

**Suggestion:** after switching to the deployed RPC URL, re-check the network entry and test a small balance query before importing tokens.

Then follow the same setup steps above.

---

## 📊 Available Quantum Tokens to Add

| Token | Symbol | Decimals | Type |
|-------|--------|----------|------|
| Quantum Token | QTC | 18 | Native |
| Tether USD | USDT | 6 | Stablecoin |
| USD Coin | USDC | 6 | Stablecoin |
| Dai Stablecoin | DAI | 18 | Stablecoin |
| Ethereum | ETH | 18 | Layer 1 |
| Bitcoin | BTC | 8 | Layer 1 |
| Wrapped Ethereum | WETH | 18 | Wrapped |
| Wrapped Bitcoin | WBTC | 8 | Wrapped |
| Chainlink | LINK | 18 | Oracle |
| Uniswap | UNI | 18 | DeFi |
| Aave | AAVE | 18 | Lending |
| Curve DAO | CRV | 18 | AMM |
| Maker | MKR | 18 | Governance |
| Polygon | MATIC | 18 | Layer 2 |
| Arbitrum | ARB | 18 | Layer 2 |
| Optimism | OP | 18 | Layer 2 |
| Lido DAO | LDO | 18 | Staking |
| Staked ETH | stETH | 18 | Staking |

---

## 🔑 Test Account Details

**Primary Test Account:**
```
Ethereum Address: 0x0f11b1f2ec1F72A3B6B1C69c4B67d0a360fa6708
Quantum Address: qb1edbaa7fc1ad2bb19c508a25fa459711893b42df
Private Key: fc6feb93b58f19c72602c4eb1be635a1c96800aaf4e41e6feba24bbc6ee9a0f1

Alternative Accounts:
0xC21D85e212790C24d4C8d17480983324c4D088FE
0xc2aC73aD6Bcf1463d647C153241d54fa84264E59
```

---

## 💱 What You Can Do with Trust Wallet + Quantum

✅ **Send/Receive QTC** between Trust Wallet users
✅ **Multi-chain support** (manage QTC + Ethereum + Bitcoin)
✅ **Swap tokens** using built-in DEX (if enabled)
✅ **Bridge Bitcoin** to Quantum tokens
✅ **DeFi interactions** (liquidity pools, staking)
✅ **Non-custodial** security (you control private keys)
✅ **Hardware wallet support** (Ledger, Trezor)
✅ **Staking rewards** (if configured)
✅ **NFT support** (display quantum NFTs)

---

## 🔐 Security Checklist

- ✅ Non-custodial: Trust Wallet never has your keys
- ✅ Seed phrase: 12/24 words recoverable
- ✅ Private keys: Only stored locally on your phone
- ✅ Test network: Safe to experiment
- ✅ No real funds: Use testnet tokens only
- ⚠️ Backup seed phrase: Write it down, store safely
- ⚠️ PIN protection: Enable lock screen security
- ⚠️ Never share seed phrase: Treat like a password

---

## 🎯 Features in Trust Wallet

### Built-in DEX
- **Token swaps** at competitive rates
- **Liquidity pools** support
- **Price charts** in real-time
- **Slippage protection**

### Portfolio Management
- **View all tokens** across networks
- **Total balance** in fiat currency
- **Transaction history** by token
- **Gas fee estimation**

### Security Features
- **Biometric lock** (Face ID / Touch ID)
- **PIN protection**
- **Backup recovery**
- **Verified addresses**

### Advanced Features
- **Custom RPCs** (Quantum Genesis)
- **Wallet connect** for dApps
- **Hardware wallet** support
- **Token search** function

---

## 🐛 Troubleshooting

### "Network not found"
→ Verify RPC server is running: `node rpc-server.js`
→ Check correct RPC URL: `http://localhost:3000`
→ Verify Chain ID: `1337`

### "Can't add custom token"
→ Make sure network is selected (Quantum Genesis)
→ Check contract address format
→ Verify token exists on blockchain
→ Try copying address from token-registry

### "No balance showing"
→ Refresh wallet (pull down)
→ Check address is correct
→ Verify tokens were minted for your address
→ Try sending from dashboard first

### "Transaction failed"
→ Check you have enough gas (QTC)
→ Verify recipient address format
→ Make sure network is correct
→ Check transaction fee

### "Can't import account"
→ Verify seed phrase is correct (12 or 24 words)
→ Check private key format (starts with 0x)
→ Make sure network is available
→ Try importing from recovery phrase instead

---

## 📱 Comparison: Trust Wallet vs Others

| Feature | Trust Wallet | MetaMask | ZenGo |
|---------|---|---|---|
| **Mobile** | ✅ Yes | ✅ Extension | ✅ Yes |
| **Multi-chain** | ✅ 70+ | ✅ Limited | ✅ Yes |
| **Hardware wallet** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Built-in DEX** | ✅ Yes | ❌ No | ✅ Yes |
| **Non-custodial** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Gas fee control** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Custom RPC** | ✅ Yes | ✅ Yes | ✅ Yes |

**Best for:** Multi-chain support and built-in trading

---

## 🔄 Syncing Between Wallets

If using Trust Wallet + MetaMask + ZenGo:

1. Use same seed phrase in all wallets
2. Import same account in each
3. All wallets show same balance
4. Transactions visible in all
5. Gas fees may vary by wallet

---

## 💡 Tips & Tricks

**Tip 1: Watch-Only Accounts**
- View account without private key
- Great for monitoring
- No transactions possible

**Tip 2: Multiple Accounts**
- Create multiple from same seed
- Different addresses
- Separate tokens/NFTs

**Tip 3: Custom Networks**
- Add multiple blockchains
- Manage testnet separately
- Switch between them easily

**Tip 4: Security Layers**
- Enable PIN lock
- Use biometric lock
- Back up seed phrase

---

## 📊 Monitor Your Portfolio

### In Trust Wallet:
- Total portfolio value
- Token balances by network
- Transaction history
- Gas fee tracking
- Price charts

### In Dashboard:
- Detailed blockchain view
- Block mining status
- Network statistics
- Advanced transactions
- Consensus info

---

## 🚀 Advanced: DApp Browser

Trust Wallet has a built-in DApp browser:

1. Open Trust Wallet
2. Tap **Browser** tab
3. Paste your dashboard URL
4. Interact with DeFi protocols
5. Trust Wallet signs transactions

---

## 📞 Support & Resources

| Resource | Link |
|----------|------|
| Trust Wallet | https://trustwallet.com |
| Support | https://support.trustwallet.com |
| Discord | https://discord.gg/trustwallet |
| Blog | https://blog.trustwallet.com |
| GitHub | https://github.com/trustwallet |

---

## 🎯 Quick Checklist

- [ ] Download Trust Wallet from App Store
- [ ] Create or import wallet
- [ ] Add Quantum Genesis network
- [ ] Import your account
- [ ] Add QTC token
- [ ] Add stablecoins (USDT/USDC)
- [ ] Add ETH/BTC tokens
- [ ] Test send transaction
- [ ] Enable security (PIN/biometric)
- [ ] Backup seed phrase

---

## 🔐 Final Security Notes

⚠️ **IMPORTANT:**
- Never share your seed phrase
- Never share your private keys
- Never enter them on websites
- Only use official Trust Wallet app
- Keep your phone secure
- Back up seed phrase offline

✅ **DO:**
- Store seed phrase safely
- Use strong PIN
- Enable biometric lock
- Update app regularly
- Test on testnet first

---

## 💬 Next Steps

1. ✅ Download Trust Wallet (iOS/Android)
2. ✅ Create or import wallet
3. ✅ Add Quantum Genesis network
4. ✅ Import your account
5. ✅ Add Quantum tokens
6. ✅ Start using! 🚀

---

**Happy trading with Trust Wallet & Quantum Blockchain Genesis!** 🎉

For more help, see:
- [ZENGO_INTEGRATION.md](ZENGO_INTEGRATION.md) (similar setup)
- [METAMASK_GUIDE.md](METAMASK_GUIDE.md) (alternative wallet)
- [DASHBOARD_README.md](DASHBOARD_README.md) (token management)
