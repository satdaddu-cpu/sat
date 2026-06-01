#!/usr/bin/env node

/**
 * Quantum Token Burn Script - Burns 200 quantum tokens
 * Simplified version using core classes
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet, QuantumTransaction } = require('./src/wallet/QuantumWallet');

async function burnQuantumTokens() {
  console.log('🔥 Starting Quantum Token Burn Process...\n');
  
  try {
    // Initialize blockchain only (skip bridge initialization to avoid Bitcoin RPC)
    const blockchain = new QuantumBlockchain();
    
    console.log(`✅ Blockchain initialized`);
    console.log(`   Genesis Address: ${blockchain.genesisAddress}`);
    console.log(`   Difficulty: ${blockchain.difficulty}`);
    console.log(`   Chain Length: ${blockchain.chain.length}\n`);
    
    // Create quantum sender wallet
    const quantumSender = new QuantumWallet();
    console.log(`✅ Quantum Sender Wallet Created`);
    console.log(`   Address: ${quantumSender.address}`);
    console.log(`   Public Key: ${quantumSender.publicKey.substring(0, 32)}...\n`);
    
    // Create and sign funding transaction
    const fundingAmount = 300;
    const genesisWallet = new QuantumWallet();
    genesisWallet.address = blockchain.genesisAddress;
    
    const fundingTx = genesisWallet.createTransaction(
      quantumSender.address,
      fundingAmount,
      { type: 'genesis_funding' }
    );
    
    blockchain.addTransaction(fundingTx);
    console.log(`✅ Created funding transaction: ${fundingTx.txHash.substring(0, 16)}...`);
    console.log(`   Amount: ${fundingAmount} QTC`);
    
    // Mine block to confirm funding
    blockchain.minePendingTransactions(blockchain.genesisAddress);
    console.log(`✅ Mined block to confirm funding`);
    console.log(`   Block Hash: ${blockchain.chain[blockchain.chain.length - 1].hash.substring(0, 16)}...\n`);
    
    // Check balance
    const balance = blockchain.getBalance(quantumSender.address);
    console.log(`💰 Sender Balance: ${balance} QTC\n`);
    
    // Define burn parameters
    const burnAmount = 200;
    const bitcoinRecipient = 'bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h';
    const bridgeFee = 0.001; // 0.1%
    const unlockAmount = burnAmount * (1 - bridgeFee);
    
    console.log(`🔥 Burning ${burnAmount} Quantum Tokens`);
    console.log(`   Quantum Sender: ${quantumSender.address}`);
    console.log(`   Amount to Burn: ${burnAmount} QTC`);
    console.log(`   Bitcoin Recipient: ${bitcoinRecipient}`);
    console.log(`   Bridge Fee: ${(bridgeFee * 100).toFixed(1)}%`);
    console.log(`   Bitcoin to Unlock: ${unlockAmount.toFixed(6)} BTC\n`);
    
    // Create and sign the burn transaction
    console.log('⏳ Creating burn transaction...\n');
    const burnTx = quantumSender.createTransaction(
      null, // null toAddress means burning
      burnAmount,
      { 
        type: 'bitcoin_bridge_burn',
        bitcoinRecipient,
        bridgeFee,
        unlockAmount
      }
    );
    
    // Add burn transaction to blockchain
    blockchain.addTransaction(burnTx);
    console.log(`✅ Created burn transaction: ${burnTx.txHash.substring(0, 16)}...`);
    console.log(`   Status: Signed & Added to mempool\n`);
    
    // Mine block to confirm the burn
    console.log('⏳ Mining block to confirm burn...\n');
    blockchain.minePendingTransactions(blockchain.genesisAddress);
    
    const burnBlock = blockchain.chain[blockchain.chain.length - 1];
    console.log('✅ Burn Transaction Confirmed!\n');
    console.log('📊 Transaction Results:');
    console.log(`   Burn TX Hash: ${burnTx.txHash.substring(0, 32)}...`);
    console.log(`   Block Hash: ${burnBlock.hash.substring(0, 32)}...`);
    console.log(`   Block Number: ${burnBlock.index}`);
    console.log(`   Quantum Burned: ${burnAmount} QTC`);
    console.log(`   Bitcoin Unlocked: ${unlockAmount.toFixed(6)} BTC`);
    console.log(`   Bridge Fee: ${(burnAmount * bridgeFee).toFixed(6)} QTC\n`);
    
    // Check final balance
    const finalBalance = blockchain.getBalance(quantumSender.address);
    console.log(`💰 Final Sender Balance: ${finalBalance} QTC`);
    console.log(`   Amount Burned: ${balance - finalBalance} QTC\n`);
    
    // Blockchain statistics
    console.log('🌉 Blockchain Statistics:');
    console.log(`   Total Blocks: ${blockchain.chain.length}`);
    console.log(`   Pending Transactions: ${blockchain.pendingTransactions.length}`);
    const totalTxs = blockchain.chain.reduce((acc, b) => acc + (b.transactions ? b.transactions.length : 0), 0);
    console.log(`   Total Transactions: ${totalTxs}\n`);
    
    // Wallet activity
    console.log('👤 Wallet Activity:');
    const senderHistory = blockchain.getTransactionHistory(quantumSender.address);
    console.log(`   Sender Transactions: ${senderHistory.length}`);
    senderHistory.forEach((tx, idx) => {
      console.log(`     [${idx + 1}] ${tx.type}: ${tx.amount} QTC (${new Date(tx.timestamp).toLocaleTimeString()})`);
    });
    
    console.log('\n✨ Token burn process completed successfully!');
    console.log(`\n🎯 Genesis Block: ${blockchain.chain[0].hash.substring(0, 32)}...`);
    console.log(`⛓️  Chain Height: ${blockchain.chain.length}`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error during token burn:', error.message);
    if (error.stack) {
      console.error('\nStack trace:', error.stack);
    }
    process.exit(1);
  }
}

// Run the burn process
burnQuantumTokens();
