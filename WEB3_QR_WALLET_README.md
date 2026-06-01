# 🔐 Web3 QR Wallet Connector

A quantum-resistant Web3 wallet connector with QR code generation and management for the Quantum Blockchain Genesis platform.

## Features

### 🎯 Core Capabilities
- **Wallet Generation**: Create quantum-resistant wallets with unique addresses
- **Wallet Import**: Import existing wallets using seed phrases or private keys
- **QR Code Generation**: Generate and download QR codes for wallet addresses
- **Wallet Connection**: Connect and manage multiple wallets
- **Transaction Management**: Send transactions between wallets
- **Connection History**: Track all wallet connections and transactions
- **Local Storage**: Persistent wallet data using browser localStorage

### 🔐 Security Features
- **Quantum-Resistant Addresses**: Addresses prefixed with `qb1` for quantum resistance
- **Seed Phrase Support**: BIP39-style seed phrases for wallet recovery
- **Public/Private Key Pairs**: Cryptographic key management
- **QR Code Encryption**: Secure QR code encoding with wallet metadata

## Getting Started

### Opening the Wallet Connector

1. **Navigate to the Wallet Connector**:
   ```
   file:///home/mon/quantum-blockchain-Genesis/web3-qr-wallet.html
   ```

2. **Or serve via HTTP**:
   ```bash
   cd /home/mon/quantum-blockchain-Genesis
   python -m http.server 8000
   # Then visit: http://localhost:8000/web3-qr-wallet.html
   ```

### Creating a New Wallet

1. Click **"New Wallet"** tab
2. Enter a wallet name (optional)
3. Click **"Generate Wallet"**
4. Your wallet details will appear:
   - **Address**: Unique quantum-resistant address
   - **Balance**: Current wallet balance
   - **QR Code**: Scannable QR code for wallet data

### Importing an Existing Wallet

1. Click **"Import"** tab
2. Paste your seed phrase or private key
3. Click **"Import Wallet"**
4. Your wallet will be restored with its data

### Generating QR Code

After creating a wallet:
1. The QR code appears automatically in the right panel
2. Click **"⬇️ Download QR Code"** to save as PNG
3. QR code contains:
   - Wallet address
   - Public key
   - Network information
   - Timestamp

### Connecting Wallets

1. Navigate to **"Connection Management"** section
2. Select the **"Connect Wallet"** tab
3. Optionally enter a recipient address
4. Click **"🔗 Connect Wallet"**
5. Status will show as **"✅ Connected"**

### Sending Transactions

1. Go to the **"Send Transaction"** tab
2. Enter:
   - **Recipient Address**: Target wallet address
   - **Amount**: Amount in QTC to transfer
   - **Transaction Data** (optional): Custom JSON metadata
3. Click **"📤 Send Transaction"**
4. Transaction will be processed and confirmed

### Viewing Connection History

1. Click the **"Connection History"** tab
2. View all past connections with:
   - Connection status (✅ Connected / ❌ Disconnected)
   - Timestamp
   - Wallet address
3. Click **"Clear History"** to reset

## QR Code Format

The generated QR code contains the following JSON data:

```json
{
  "type": "wallet",
  "address": "qb1...",
  "publicKey": "pk1...",
  "timestamp": 1717152000000,
  "network": "quantum-genesis",
  "version": "1.0"
}
```

## API Methods

### Wallet Management
```javascript
wallet.generateWallet()           // Create new wallet
wallet.importWallet()             // Import existing wallet
wallet.displayWallet(wallet)      // Display wallet info
```

### QR Operations
```javascript
wallet.generateQRCode(wallet)     // Generate QR code
wallet.downloadQR()               // Download QR as PNG
```

### Connection Management
```javascript
wallet.connectWallet()            // Connect wallet
wallet.disconnectWallet()         // Disconnect wallet
wallet.addHistoryItem(record)     // Add connection to history
```

### Transactions
```javascript
wallet.sendTransaction()          // Send transaction
wallet.transactionHistory         // Array of all transactions
```

### Storage
```javascript
wallet.saveToStorage()            // Save to localStorage
wallet.loadFromStorage()          // Load from localStorage
```

## Wallet Address Format

### Quantum-Resistant Address
- **Prefix**: `qb1` (Quantum Blockchain)
- **Length**: 43 characters total
- **Format**: `qb1` + 40-char hash
- **Example**: `qb1706bd862409287063773e02bace6b03fc5a0409`

### Key Formats
- **Public Key**: `pk1` + 64-char hash
- **Private Key**: 64-character hex string

## Data Storage

All data is stored in browser localStorage under the key `web3-qr-wallet-data`:

```javascript
{
  "currentWallet": { wallet object },
  "connectedWallets": [ array of wallets ],
  "transactionHistory": [ array of transactions ],
  "connectionHistory": [ array of connections ]
}
```

### Clearing Data
- Clear history from the "Connection History" tab
- Or manually delete localStorage: `localStorage.removeItem('web3-qr-wallet-data')`

## Network Information

- **Network Name**: Quantum Genesis
- **Chain ID**: 1
- **Network Type**: Quantum-Resistant Blockchain

## Security Considerations

⚠️ **Important Security Notes**:

1. **Private Key Protection**: 
   - Never share your private key
   - Store seed phrases securely
   - Use this in secure environments only

2. **QR Code Safety**:
   - QR codes contain public wallet information
   - Only share if you're comfortable with public visibility

3. **Local Storage**:
   - Data is stored unencrypted in browser localStorage
   - Clear browser data to remove wallet information

4. **Browser Security**:
   - Use in private browsing mode for additional security
   - Keep browser and extensions updated

## Troubleshooting

### QR Code Not Displaying
- Ensure browser allows JavaScript
- Check console for errors (F12)
- Try refreshing the page

### Wallet Not Saved
- Check if localStorage is enabled
- Clear browser cache and try again
- Verify browser security settings

### Import Fails
- Ensure seed phrase or private key is valid
- Remove extra spaces or line breaks
- Check wallet format compatibility

## Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- LocalStorage enabled
- No external dependencies (QRCode library included via CDN)

## File Structure

```
web3-qr-wallet/
├── web3-qr-wallet.html      # Main HTML interface
├── web3-qr-wallet.js        # JavaScript logic
└── README.md                 # This file
```

## Browser Compatibility

- ✅ Chrome/Chromium 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Future Enhancements

- [ ] Multiple language support
- [ ] Hardware wallet integration
- [ ] Biometric authentication
- [ ] Multi-signature wallets
- [ ] Advanced transaction analytics
- [ ] Portfolio management
- [ ] Token swaps integration
- [ ] NFT support

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Ensure browser compatibility
4. Clear cache and localStorage if needed

---

**Network**: Quantum Blockchain Genesis  
**Version**: 1.0  
**Last Updated**: 2026-05-31
