#!/usr/bin/env node

/**
 * Script: create-qtc-usdt-pool-and-swap.js
 * Purpose: Create a QTC/USDT liquidity pool and perform a swap
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumDeFiProtocol } = require('./src/defi/QuantumDeFi');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');

async function main() {
  // Initialize blockchain and DeFi protocol
  const blockchain = new QuantumBlockchain();
  const defi = new QuantumDeFiProtocol(blockchain);

  // Create wallet (or use your imported one)
  const wallet = new QuantumWallet();
  const creator = wallet.address;
  console.log('Creator address:', creator);

  // Create QTC/USDT pool
  const initialQTC = 1000;
  const initialUSDT = 10000;
  const poolId = defi.createLiquidityPool('QTC', 'USDT', initialQTC, initialUSDT, creator);
  console.log('QTC/USDT Pool created! Pool ID:', poolId);

  // Perform a swap: 390 QTC -> USDT
  const amountIn = 390;
  const minAmountOut = 0; // Accept any output for demo
  const swapResult = defi.swap(poolId, 'QTC', amountIn, minAmountOut, creator);
  console.log(`Swapped ${amountIn} QTC for ${swapResult.amountOut} USDT (fee: ${swapResult.fee})`);
}

main();
