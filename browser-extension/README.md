# Quantum Blockchain Browser Extension

A lightweight Chrome/Firefox extension for interacting with the Quantum Blockchain Genesis app running on `http://localhost:3000`.

## Features

- **Wallet Management**: Auto-generates and stores a wallet address in browser storage
- **Balance Display**: Real-time balance refresh from your local app
- **Send Transactions**: Create and send transactions directly from the popup
- **Quick Access**: One-click button to open the full app
- **Copy Address**: Copy your wallet address with one click

## Installation

### Chrome
1. Clone or extract this repository to `/browser-extension`
2. Open `chrome://extensions/` in Chrome
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select the `browser-extension` folder
5. The extension should appear in your toolbar

### Firefox
1. Open `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select the `manifest.json` file from `browser-extension/`
4. The extension will load (temporary; reinstall on browser restart)

## Usage

1. Ensure the Quantum Blockchain Genesis server is running (`npm start` on port 3000)
2. Click the extension icon in your browser toolbar
3. Your wallet address will be auto-generated on first use
4. View your balance, send transactions, or open the full app

## Files

- `manifest.json` - Extension configuration (MV3)
- `popup.html` - Extension popup UI
- `popup.js` - Popup logic and API calls
- `icon*.png` - Extension icons (to be created or use generic images)

## Notes

- The extension requires `http://localhost:3000` to be running
- Wallet data is stored in Chrome storage (not backed up)
- All transactions go through your local API
- For production, configure CORS and secure communication
