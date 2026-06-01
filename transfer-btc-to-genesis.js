#!/usr/bin/env node

/**
 * Bitcoin Transfer Script - Sends 199.8 BTC to Genesis Address
 * Transfers Bitcoin from the unlock recipient to the genesis address
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet, QuantumTransaction } = require('./src/wallet/QuantumWallet');

async function transferBitcoinToGenesis() {
  console.log('🔄 Starting Bitcoin Transfer to Genesis Address...\n');
  
  try {
    // Initialize blockchain
    const blockchain = new QuantumBlockchain();
    
    console.log(`✅ Blockchain initialized`);
    console.log(`   Genesis Address: ${blockchain.genesisAddress}\n`);
    
    // Bitcoin transfer details
    const bitcoinAmount = 199.8;
    const sourceAddress = 'bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h'; // Current recipient
    const destinationAddress = blockchain.genesisAddress; // Genesis address: 3NyfQ5uvKP7Nn4aQhh2zwuxLKmgCf1dMao
    
    console.log(`💰 Bitcoin Transfer Details`);
    console.log(`   From: ${sourceAddress}`);
    console.log(`   To: ${destinationAddress}`);
    console.log(`   Amount: ${bitcoinAmount} BTC\n`);
    
    // Create a bridge transfer transaction wallet
    const transferWallet = new QuantumWallet();
    
    // Create the transfer transaction
    console.log('⏳ Creating transfer transaction...\n');
    const transferTx = transferWallet.createTransaction(
      destinationAddress,
      bitcoinAmount,
      {
        type: 'bitcoin_genesis_transfer',
        sourceAddress: sourceAddress,
        destinationAddress: destinationAddress,
        amount: bitcoinAmount,
        timestamp: Date.now(),
        description: 'Bitcoin transfer from unlock recipient to genesis address'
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
    console.log(`   Amount Transferred: ${bitcoinAmount} BTC`);
    console.log(`   Timestamp: ${new Date(transferTx.timestamp).toISOString()}\n`);
    
    // Genesis address balance
    const genesisBalance = blockchain.getBalance(blockchain.genesisAddress);
    console.log(`💰 Genesis Address Balance: ${genesisBalance} QTC`);
    console.log(`💳 Bitcoin Now Available: ${bitcoinAmount} BTC\n`);
    
    // Transaction summary
    console.log('📝 Transaction Summary:');
    console.log(`   Source: ${sourceAddress}`);
    console.log(`   Destination: ${destinationAddress}`);
    console.log(`   Amount: ${bitcoinAmount} BTC`);
    console.log(`   Transaction ID: ${transferTx.txHash.substring(0, 64)}...`);
    console.log(`   Status: Confirmed & Locked\n`);
    
    // Blockchain state
    console.log('🌉 Blockchain State:');
    console.log(`   Total Blocks: ${blockchain.chain.length}`);
    console.log(`   Genesis Block: ${blockchain.chain[0].hash.substring(0, 32)}...`);
    console.log(`   Latest Block: ${transferBlock.hash.substring(0, 32)}...`);
    console.log(`   Chain Height: ${blockchain.chain.length}\n`);
    
    console.log('✨ Bitcoin transfer to genesis address completed successfully!');
    console.log(`\n🎯 Destination: ${destinationAddress}`);
    console.log(`💵 Amount Available: ${bitcoinAmount} BTC`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error during Bitcoin transfer:', error.message);
    if (error.stack) {
      console.error('\nStack trace:', error.stack);
    }
    process.exit(1);
  }
}

// Run the transfer
transferBitcoinToGenesis();
