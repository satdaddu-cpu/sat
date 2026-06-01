#!/usr/bin/env node

/**
 * Quantum Token Transfer Script - Sends 100 QTC to specified address
 * Transfers 100 quantum tokens from genesis address
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet, QuantumTransaction } = require('./src/wallet/QuantumWallet');

async function sendTokens() {
  console.log('🔄 Starting Quantum Token Transfer...\n');
  
  try {
    // Initialize blockchain
    const blockchain = new QuantumBlockchain();
    
    console.log(`✅ Blockchain initialized`);
    console.log(`   Genesis Address: ${blockchain.genesisAddress}\n`);
    
    // Transfer details
    const tokenAmount = 100;
    const sourceAddress = blockchain.genesisAddress;
    const destinationAddress = 'bc1q0asv0zwy40swwnasy9eummtjdlz52w5agq8krp';
    
    console.log(`💰 Token Transfer Details`);
    console.log(`   From: ${sourceAddress}`);
    console.log(`   To: ${destinationAddress}`);
    console.log(`   Amount: ${tokenAmount} QTC\n`);
    
    // Create genesis wallet
    const genesisWallet = new QuantumWallet();
    genesisWallet.address = sourceAddress;
    
    // Create the transfer transaction
    console.log('⏳ Creating transfer transaction...\n');
    const transferTx = genesisWallet.createTransaction(
      destinationAddress,
      tokenAmount,
      {
        type: 'token_transfer',
        sourceAddress: sourceAddress,
        destinationAddress: destinationAddress,
        amount: tokenAmount,
        timestamp: Date.now(),
        description: '100 QTC transfer to recipient'
      }
    );
    
    // Add transaction to blockchain
    blockchain.addTransaction(transferTx);
    console.log(`✅ Transfer transaction created`);
    console.log(`   TX Hash: ${transferTx.txHash.substring(0, 32)}...`);
    console.log(`   Status: Signed & Added to mempool\n`);
    
    // Mine block to confirm transfer
    console.log('⏳ Mining block to confirm transfer...\n');
    blockchain.minePendingTransactions(blockchain.genesisAddress);
    
    const transferBlock = blockchain.chain[blockchain.chain.length - 1];
    console.log('✅ Transfer Confirmed!\n');
    console.log('📊 Transfer Results:');
    console.log(`   Transfer TX Hash: ${transferTx.txHash.substring(0, 32)}...`);
    console.log(`   Block Hash: ${transferBlock.hash.substring(0, 32)}...`);
    console.log(`   Block Number: ${transferBlock.index}`);
    console.log(`   Amount Transferred: ${tokenAmount} QTC`);
    console.log(`   Timestamp: ${new Date(transferTx.timestamp).toISOString()}\n`);
    
    // Get balance after transfer
    const genesisBalance = blockchain.getBalance(sourceAddress);
    console.log(`💰 Genesis Address Balance After Transfer: ${genesisBalance} QTC\n`);
    
    // Transaction summary
    console.log('📝 Transaction Summary:');
    console.log(`   Source: ${sourceAddress}`);
    console.log(`   Destination: ${destinationAddress}`);
    console.log(`   Amount: ${tokenAmount} QTC`);
    console.log(`   Transaction ID: ${transferTx.txHash.substring(0, 64)}...`);
    console.log(`   Status: Confirmed & Locked\n`);
    
    // Blockchain state
    console.log('🌉 Blockchain State:');
    console.log(`   Total Blocks: ${blockchain.chain.length}`);
    console.log(`   Genesis Block: ${blockchain.chain[0].hash.substring(0, 32)}...`);
    console.log(`   Latest Block: ${transferBlock.hash.substring(0, 32)}...`);
    console.log(`   Chain Height: ${blockchain.chain.length}\n`);
    
    console.log('✨ Token transfer completed successfully!');
    console.log(`\n🎯 Recipient: ${destinationAddress}`);
    console.log(`💵 Amount Received: ${tokenAmount} QTC`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error during token transfer:', error.message);
    if (error.stack) {
      console.error('\nStack trace:', error.stack);
    }
    process.exit(1);
  }
}

// Run the transfer
sendTokens();
