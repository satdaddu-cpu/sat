#!/usr/bin/env node

/**
 * Quantum Token Burn Script - Burns 200 quantum tokens
 * Unlocks equivalent Bitcoin after fee deduction
 */

require('dotenv').config();
const QuantumGenesisApp = require('./src/index');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');

async function burnQuantumTokens() {
  console.log('🔥 Starting Quantum Token Burn Process...\n');
  
  try {
    // Initialize the application
    const app = new QuantumGenesisApp();
    const blockchain = app.blockchain;
    const bridge = app.bitcoinBridge;
    
    console.log(`✅ Blockchain initialized`);
    console.log(`   Genesis Address: ${blockchain.genesisAddress}`);
    console.log(`   Genesis Block: ${blockchain.chain[0]?.hash?.substring(0, 16)}...`);
    console.log(`   Current Chain Length: ${blockchain.chain.length}\n`);
    
    // Create quantum sender wallet
    const quantumSender = new QuantumWallet();
    console.log(`✅ Quantum Sender Wallet Created`);
    console.log(`   Address: ${quantumSender.address}`);
    console.log(`   Public Key: ${quantumSender.publicKey.substring(0, 32)}...\n`);
    
    // Create genesis wallet for funding (no signature needed for genesis)
    const genesisWallet = new QuantumWallet();
    genesisWallet.address = blockchain.genesisAddress;
    
    // First, add balance to the sender (simulate initial funding)
    const fundingAmount = 300; // Give enough balance for 200 token burn
    const fundingTransaction = genesisWallet.createTransaction(
      quantumSender.address,
      fundingAmount,
      { type: 'genesis_funding' }
    );
    
    blockchain.addTransaction(fundingTransaction);
    console.log(`✅ Funded sender with ${fundingAmount} quantum tokens`);
    
    // Mine a block to confirm the funding
    blockchain.minePendingTransactions(blockchain.genesisAddress);
    console.log(`✅ Mined block to confirm funding\n`);
    
    // Verify balance
    const balance = blockchain.getBalance(quantumSender.address);
    console.log(`💰 Sender Balance: ${balance} QTC\n`);
    
    // Define burn parameters
    const burnAmount = 200;
    const bitcoinRecipient = 'bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h';
    
    console.log(`🔥 Burning 200 Quantum Tokens`);
    console.log(`   Quantum Sender: ${quantumSender.address}`);
    console.log(`   Amount to Burn: ${burnAmount} QTC`);
    console.log(`   Bitcoin Recipient: ${bitcoinRecipient}`);
    console.log(`   Bridge Fee: ${(bridge.bridgeFee * 100).toFixed(1)}%\n`);
    
    // Execute the burn
    console.log('⏳ Processing burn transaction...\n');
    const result = await bridge.burnQuantumAndUnlock(
      quantumSender.address,
      burnAmount,
      bitcoinRecipient
    );
    
    console.log('✅ Burn Transaction Completed!\n');
    console.log('📊 Transaction Results:');
    console.log(`   Transfer ID: ${result.transferId}`);
    console.log(`   Quantum Burned: ${burnAmount} QTC`);
    console.log(`   Bitcoin Unlocked: ${result.unlockAmount} BTC`);
    console.log(`   Bridge Fee: ${result.fee.toFixed(6)} QTC`);
    console.log(`   Bitcoin TX Hash: ${result.bitcoinTxHash}\n`);
    
    // Check final balance
    const finalBalance = blockchain.getBalance(quantumSender.address);
    console.log(`💰 Final Sender Balance: ${finalBalance} QTC`);
    console.log(`   Amount Burned: ${balance - finalBalance} QTC\n`);
    
    // Get bridge statistics
    console.log('🌉 Bridge Statistics:');
    console.log(`   Total BTC Locked: ${bridge.bridgeContract.totalLocked} BTC`);
    console.log(`   Total Quantum Minted: ${bridge.bridgeContract.totalMinted} QTC`);
    console.log(`   Total Transactions: ${bridge.bridgeContract.transactions.length}\n`);
    
    console.log('✨ Token burn process completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error during token burn:', error.message);
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  }
}

// Run the burn process
burnQuantumTokens();
