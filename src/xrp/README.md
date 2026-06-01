# XRP Bridge & Liquidity Pool

This module provides a simple bridge and AMM liquidity pool for swapping between QTC (Quantum Token Credits) and XRP.

## Features
- Add/remove liquidity (QTC/XRP)
- Swap QTC for XRP and vice versa
- Constant product AMM (Uniswap v1 style)

## Usage Example
```js
const { XRPBridge } = require('./XRPBridge');
const bridge = new XRPBridge();

// Add liquidity
bridge.addLiquidity('provider1', 1000, 500);

// Swap QTC for XRP
const xrpReceived = bridge.swapQTCforXRP('user1', 100);
console.log('XRP received:', xrpReceived);

// Swap XRP for QTC
const qtcReceived = bridge.swapXRPforQTC('user2', 50);
console.log('QTC received:', qtcReceived);

// Get reserves
console.log(bridge.getReserves());

// XRP Ledger wallet generation and faucet support
// The Express API exposes these endpoints:
//   POST /api/xrp/wallet/create   -> create a new XRP wallet for testnet use
//   POST /api/xrp/faucet         -> fund a testnet address via the configured faucet
//   POST /api/xrp/send-real      -> send XRP on the real XRP Ledger using a secret key

// Example wallet flow from the server:
// 1. POST /api/xrp/wallet/create
// 2. POST /api/xrp/faucet { address }
// 3. POST /api/xrp/send-real { fromAddress, fromSecret, toAddress, amount, memo }
```
