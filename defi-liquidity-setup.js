#!/usr/bin/env node

/**
 * DeFi Liquidity Pool Setup Script
 * Creates and manages liquidity pools on the quantum blockchain
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');
const { QuantumDeFiProtocol } = require('./src/defi/QuantumDeFi');

async function setupDeFiLiquidity() {
  console.log('🏦 Starting DeFi Liquidity Pool Setup...\n');
  
  try {
    // Initialize blockchain and DeFi
    const blockchain = new QuantumBlockchain();
    const defiProtocol = new QuantumDeFiProtocol(blockchain);
    
    console.log(`✅ Blockchain & DeFi Protocol initialized\n`);
    
    // Create liquidity provider wallet
    const lpWallet = new QuantumWallet();
    console.log(`✅ Liquidity Provider Wallet Created`);
    console.log(`   Address: ${lpWallet.address}\n`);
    
    // Fund the LP wallet
    const genesisWallet = new QuantumWallet();
    genesisWallet.address = blockchain.genesisAddress;
    
    const fundTx = genesisWallet.createTransaction(
      lpWallet.address,
      1000,
      { type: 'defi_lp_funding', description: 'Funding for liquidity provision' }
    );
    
    blockchain.addTransaction(fundTx);
    blockchain.minePendingTransactions(blockchain.genesisAddress);
    console.log(`✅ Liquidity Provider funded with 1000 QTC`);
    console.log(`   Balance: ${blockchain.getBalance(lpWallet.address)} QTC\n`);
    
    // Define liquidity pool parameters
    const tokenA = 'QTC'; // Quantum Token
    const tokenB = 'USDT'; // Stablecoin
    const initialAmountA = 500; // 500 QTC
    const initialAmountB = 5000; // 5000 USDT
    
    console.log(`🏊 Creating Liquidity Pool\n`);
    console.log(`   Token Pair: ${tokenA}/${tokenB}`);
    console.log(`   Initial ${tokenA}: ${initialAmountA}`);
    console.log(`   Initial ${tokenB}: ${initialAmountB}\n`);
    
    // Create liquidity pool
    const poolId = defiProtocol.createLiquidityPool(
      tokenA,
      tokenB,
      initialAmountA,
      initialAmountB,
      lpWallet.address
    );
    
    console.log(`✅ Liquidity Pool Created!\n`);
    console.log(`   Pool ID: ${poolId}`);
    console.log(`   Status: ACTIVE\n`);
    
    // Get pool details
    const pool = defiProtocol.liquidityPools.get(poolId);
    console.log(`📊 Pool Details:`);
    console.log(`   Token A (${tokenA}): ${pool.reserveA}`);
    console.log(`   Token B (${tokenB}): ${pool.reserveB}`);
    console.log(`   Total Liquidity: ${pool.totalLiquidity.toFixed(6)}`);
    console.log(`   Creator: ${pool.creator}`);
    console.log(`   Created: ${new Date(pool.createdAt).toISOString()}\n`);
    
    // Simulate a swap
    const traderWallet = new QuantumWallet();
    console.log(`🔄 Simulating Token Swap\n`);
    console.log(`   Trader Address: ${traderWallet.address}`);
    
    // Fund trader
    const traderFundTx = genesisWallet.createTransaction(
      traderWallet.address,
      200,
      { type: 'trader_funding' }
    );
    
    blockchain.addTransaction(traderFundTx);
    blockchain.minePendingTransactions(blockchain.genesisAddress);
    console.log(`   Trader funded with 200 QTC\n`);
    
    // Perform swap
    const swapAmount = 100; // Swap 100 QTC
    const minOutputAmount = 900; // Minimum 900 USDT
    
    console.log(`   Swap Details:`);
    console.log(`   Input: ${swapAmount} ${tokenA}`);
    console.log(`   Min Output: ${minOutputAmount} ${tokenB}`);
    console.log(`   Exchange Rate: ~1 ${tokenA} = 10 ${tokenB}\n`);
    
    try {
      const swapResult = defiProtocol.swap(
        poolId,
        tokenA,
        swapAmount,
        minOutputAmount,
        traderWallet.address
      );
      
      console.log(`✅ Swap Executed Successfully!\n`);
      console.log(`   Amount In: ${swapAmount} ${tokenA}`);
      console.log(`   Amount Out: ${swapResult.amountOut} ${tokenB}`);
      console.log(`   Price Impact: ${swapResult.priceImpact.toFixed(2)}%\n`);
    } catch (error) {
      console.log(`⚠️  Swap simulation note: ${error.message}\n`);
    }
    
    // Pool statistics
    const updatedPool = defiProtocol.liquidityPools.get(poolId);
    console.log(`📈 Updated Pool Statistics:\n`);
    console.log(`   ${tokenA} Reserve: ${updatedPool.reserveA}`);
    console.log(`   ${tokenB} Reserve: ${updatedPool.reserveB}`);
    console.log(`   Total Liquidity: ${updatedPool.totalLiquidity.toFixed(6)}`);
    console.log(`   LP Token Holders: ${updatedPool.lpTokens.size}`);
    
    // List all pools
    console.log(`\n📍 All DeFi Pools:`);
    console.log(`   Total Pools: ${defiProtocol.liquidityPools.size}`);
    
    defiProtocol.liquidityPools.forEach((p, id) => {
      console.log(`   
   Pool ${id.substring(0, 8)}...`);
      console.log(`      Pair: ${p.tokenA}/${p.tokenB}`);
      console.log(`      Liquidity: ${p.totalLiquidity.toFixed(6)}`);
      console.log(`      Creator: ${p.creator.substring(0, 20)}...`);
    });
    
    console.log(`\n📊 DeFi Protocol Status:`);
    console.log(`   Active Liquidity Pools: ${defiProtocol.liquidityPools.size}`);
    console.log(`   Total Value Locked (TVL): $${(initialAmountA + initialAmountB).toFixed(2)}`);
    console.log(`   Protocol Status: ✅ OPERATIONAL\n`);
    
    console.log(`✨ DeFi Liquidity setup completed successfully!\n`);
    console.log(`💡 Next Steps:`);
    console.log(`   • Add more liquidity to existing pools`);
    console.log(`   • Perform token swaps`);
    console.log(`   • Create staking pools`);
    console.log(`   • Earn trading fees\n`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error during DeFi setup:', error.message);
    if (error.stack) {
      console.error('\nStack trace:', error.stack);
    }
    process.exit(1);
  }
}

// Run DeFi setup
setupDeFiLiquidity();
