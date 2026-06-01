#!/usr/bin/env node

/**
 * Quick Liquidity Pool Setup
 * Create QTC/USDT liquidity pool with one command
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');
const { QuantumDeFiProtocol } = require('./src/defi/QuantumDeFi');

console.log('\n🏊 LIQUIDITY POOL SETUP\n');
console.log('=' .repeat(60) + '\n');

// Initialize
const blockchain = new QuantumBlockchain();
const defi = new QuantumDeFiProtocol();

// Create wallets
const genesisWallet = new QuantumWallet();
const lpWallet = new QuantumWallet();

console.log('👛 Wallets Created:');
console.log(`   Genesis: ${genesisWallet.address}`);
console.log(`   LP:      ${lpWallet.address}\n`);

// Fund wallets
console.log('📤 Funding Wallets...');
blockchain.addTransaction({
    from: 'system',
    to: lpWallet.address,
    amount: 2500,
    token: 'QTC',
    timestamp: Date.now()
});
console.log('   ✅ LP wallet funded with 2500 QTC\n');

// Create pool
console.log('🏊 Creating QTC/USDT Liquidity Pool...');
console.log('   Input: 500 QTC + 5000 USDT');

try {
    const pool = defi.createLiquidityPool('QTC', 'USDT', 500, 5000, lpWallet.address);
    
    console.log('\n✅ LIQUIDITY POOL CREATED!\n');
    console.log('Pool Details:');
    console.log(`   ID:              ${pool.id}`);
    console.log(`   Pair:            ${pool.token0}/${pool.token1}`);
    console.log(`   Reserve 0 (QTC): ${pool.reserve0}`);
    console.log(`   Reserve 1 (USDT): ${pool.reserve1}`);
    console.log(`   LP Tokens:       ${pool.lpTokens.toFixed(2)}`);
    console.log(`   Liquidity Index: ${pool.liquidityIndex.toFixed(4)}`);
    console.log(`   Provider:        ${lpWallet.address}\n`);
    
    // Mine block
    console.log('⛏️  Mining block...');
    blockchain.minePendingTransactions(genesisWallet.address);
    console.log('   ✅ Block mined!\n');
    
    // Show blockchain
    console.log('=' .repeat(60));
    console.log('📊 BLOCKCHAIN STATUS\n');
    console.log(`Total Blocks:       ${blockchain.chain.length}`);
    console.log(`Total Transactions: ${blockchain.getPendingTransactions().length + blockchain.chain.reduce((acc, b) => acc + b.transactions.length, 0)}`);
    console.log(`Valid:              ${blockchain.isChainValid() ? '✅ YES' : '❌ NO'}\n`);
    
    console.log('=' .repeat(60));
    console.log('\n✨ Ready to Trade!\n');
    console.log('Next: Use dashboard to perform token swaps\n');
    
} catch (error) {
    console.error('❌ Error creating pool:', error.message);
    process.exit(1);
}
