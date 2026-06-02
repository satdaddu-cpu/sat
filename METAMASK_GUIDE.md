# 🦊 MetaMask Connection Guide - Quantum Blockchain Genesis

## Quick Start

### 1️⃣ Start the RPC Server

```bash
node rpc-server.js
```

You should see:
```
📡 RPC Endpoint: http://localhost:8545
🦊 Add to MetaMask:
   Network Name: Quantum Genesis
   RPC URL: http://localhost:8545
   Chain ID: 1337
   Currency Symbol: QTC
```

### 2️⃣ Add Network to MetaMask

#### On Desktop:
1. Open MetaMask
2. Click the network dropdown (top-left)
3. Select "Add a network"
4. Fill in the details:
   - **Network Name:** Quantum Genesis
   - **RPC URL:** http://localhost:8545
   - **Chain ID:** 1337
   - **Currency Symbol:** QTC
5. Click "Save"

**Suggestion:** if the network does not connect, restart MetaMask and re-enter the network settings exactly as shown. Confirm the Chain ID is `1337` before saving.

#### On Mobile:
1. Open MetaMask
2. Tap the hamburger menu (☰)
3. Tap "Settings" → "Networks"
4. Tap "Add Network"
5. Enter the same details as above
6. Tap "Add"

### 3️⃣ Import Test Accounts

The RPC server creates 3 test accounts automatically. To import them:

1. Go to the RPC server terminal and look for wallet addresses
2. In MetaMask, click your profile icon → "Import Account"
3. Paste the **private key** from any wallet
4. MetaMask will automatically convert the Ethereum address

**Suggestion:** import one wallet first, then send a small test transaction to verify the connection and balance before using other accounts.

**Example Test Wallet:**
```
Private Key: fc6feb93b58f19c72602c4eb1be635a1c96800aaf4e41e6feba24bbc6ee9a0f1
Ethereum Address: 0x0f11b1f2ec1F72A3B6B1C69c4B67d0a360fa6708
Quantum Address: qb1edbaa7fc1ad2bb19c508a25fa459711893b42df
```

### 4️⃣ Test the Connection

Run the test script:

```bash
node test-metamask-connection.js
```

Expected output:
```
✅ Client Version: Quantum-Blockchain-Genesis/1.0.0
✅ Found 3 accounts:
   Account 1: 0x687957d2a800af9f85cfb7260dfa0e12a26a7a69
   Account 2: 0x337fd750dd223bb4be6c8306eadc8889e164029d
   Account 3: 0x4cc5633bac59ab41d4b47e45549fe8a7ce57fcfb
```

---

## 📋 Available JSON-RPC Methods

The RPC server supports these standard Ethereum methods:

### Network Information
- `net_version` - Network ID
- `net_listening` - Is listening for connections
- `eth_chainId` - Get chain ID
- `eth_networkId` - Get network ID

### Accounts
- `eth_accounts` - List all available accounts
- `eth_coinbase` - Get default account

### Account Data
- `eth_getBalance` - Get account balance
- `eth_getTransactionCount` - Get transaction count (nonce)

### Transactions
- `eth_sendTransaction` - Send a transaction
- `eth_getTransactionByHash` - Get transaction details
- `eth_estimateGas` - Estimate gas cost

### Blocks
- `eth_blockNumber` - Get latest block number
- `eth_getBlockByNumber` - Get block details

### Gas
- `eth_gasPrice` - Get current gas price

### Utilities
- `web3_clientVersion` - Get client version
- `web3_sha3` - Keccak-256 hash

---

## 🔗 Making Transactions

### Via MetaMask UI:
1. Ensure you're connected to "Quantum Genesis" network
2. Click "Send"
3. Enter recipient address (Quantum address: `qb1...` or Ethereum address: `0x...`)
4. Enter amount in QTC
5. Click "Next" → "Confirm"

### Via Web3.js:
```javascript
const Web3 = require('web3');
const web3 = new Web3('http://localhost:8545');

// Send transaction
const tx = {
    from: '0x687957d2a800af9f85cfb7260dfa0e12a26a7a69',
    to: '0x337fd750dd223bb4be6c8306eadc8889e164029d',
    value: web3.utils.toWei('10', 'ether'), // 10 QTC
    gas: 21000
};

web3.eth.sendTransaction(tx)
    .on('transactionHash', hash => console.log('TX:', hash))
    .on('receipt', receipt => console.log('Confirmed:', receipt));
```

### Via cURL:
```bash
curl -X POST http://localhost:8545 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getBalance",
    "params": ["0x687957d2a800af9f85cfb7260dfa0e12a26a7a69", "latest"],
    "id": 1
  }'
```

---

## 🐛 Troubleshooting

### "Cannot connect to MetaMask"
- Ensure RPC server is running: `node rpc-server.js`
- Check RPC URL is correct: `http://localhost:8545`
- Check firewall isn't blocking port 8545

### "Invalid network ID"
- Make sure Chain ID is set to `1337`
- Verify RPC endpoint returns correct chain ID

### "Account not found"
- Import a private key from the RPC server
- Check address format (use 0x... for Ethereum format)

### Transaction fails
- Ensure account has sufficient balance
- Check recipient address is valid (qb1... or 0x...)
- Verify gas price and gas limit

---

## 💡 Tips

1. **Multiple Addresses:** Use `eth_accounts` to see all available test accounts
2. **Custom Tokens:** Create a Quantum Token contract and add to MetaMask
3. **Persistence:** Transactions are recorded on the blockchain and persist
4. **Seed Phrases:** Use BIP-39 seed phrases for wallet recovery
5. **Network Switching:** You can switch between Quantum Genesis and other networks

---

## 🌐 Integration Examples

### Connect to MetaMask (Browser):
```javascript
// Request user connection
const accounts = await ethereum.request({
    method: 'eth_requestAccounts'
});

// Switch to Quantum Genesis network
await ethereum.request({
    method: 'wallet_switchEthereumChain',
    params: [{ chainId: '0x539' }]
});
```

### Using Web3 with Quantum:
```javascript
const Web3 = require('web3');
const web3 = new Web3('http://localhost:8545');

async function getBalance(address) {
    const balance = await web3.eth.getBalance(address);
    return web3.utils.fromWei(balance, 'ether');
}
```

### Using ethers.js:
```javascript
const { ethers } = require('ethers');

const provider = new ethers.providers.JsonRpcProvider('http://localhost:8545');
const balance = await provider.getBalance('0x687957d2a800af9f85cfb7260dfa0e12a26a7a69');
console.log(ethers.utils.formatEther(balance), 'QTC');
```

---

## ✨ Next Steps

- [ ] Connect MetaMask to Quantum Genesis network
- [ ] Import a test account
- [ ] Send your first transaction
- [ ] Create a token contract
- [ ] Deploy a smart contract
- [ ] Build a dApp on Quantum Blockchain

---

**Need Help?** Check the [README.md](README.md) or run the test script: `node test-metamask-connection.js`
