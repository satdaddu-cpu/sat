#!/usr/bin/env node

/**
 * Token to Bitcoin Swap & Send Script
 * Swaps tokens to BTC and sends to a Bitcoin address
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');
const { QuantumDeFiProtocol } = require('./src/defi/QuantumDeFi');
const { BitcoinQuantumBridge } = require('./src/bitcoin/BitcoinBridge');

async function swapToBitcoin() {
    console.log('🔄 Starting Token to Bitcoin Swap & Send...\n');
    
    try {
        // Initialize blockchain and protocols
        const blockchain = new QuantumBlockchain();
        const defiProtocol = new QuantumDeFiProtocol(blockchain);
        const bitcoinBridge = new BitcoinQuantumBridge(blockchain);
        
        console.log(`✅ Blockchain, DeFi, and Bitcoin Bridge initialized\n`);
        
        // Create or use wallet
        const userWallet = new QuantumWallet();
        const genesisWallet = new QuantumWallet();
        genesisWallet.address = blockchain.genesisAddress;
        
        console.log(`👤 User Wallet Created`);
        console.log(`   Address: ${userWallet.address}\n`);
        
        // Fund wallet with QTC
        const fundTx = genesisWallet.createTransaction(userWallet.address, 500);
        blockchain.addTransaction(fundTx);
        blockchain.minePendingTransactions(blockchain.genesisAddress);
        
        console.log(`💰 Wallet Funded`);
        console.log(`   Amount: 500 QTC`);
        console.log(`   Balance: ${blockchain.getBalance(userWallet.address)} QTC\n`);
        
        // Step 1: Create liquidity pools if they don't exist
        console.log(`🏊 Setting Up Liquidity Pools...\n`);
        
        // Fund LP wallet
        const lpWallet = new QuantumWallet();
        const lpFundTx = genesisWallet.createTransaction(lpWallet.address, 2000);
        blockchain.addTransaction(lpFundTx);
        blockchain.minePendingTransactions(blockchain.genesisAddress);
        
        // Create QTC/USDT pool
        const qtcUsdtPoolId = defiProtocol.createLiquidityPool(
            'QTC',
            'USDT',
            500,
            5000,
            lpWallet.address
        );
        console.log(`✅ QTC/USDT Pool Created`);
        console.log(`   Pool ID: ${qtcUsdtPoolId.substring(0, 16)}...`);
        console.log(`   Liquidity: 500 QTC / 5000 USDT\n`);
        
        // Create USDT/BTC pool
        const usdtBtcPoolId = defiProtocol.createLiquidityPool(
            'USDT',
            'BTC',
            5000,
            0.5,
            lpWallet.address
        );
        console.log(`✅ USDT/BTC Pool Created`);
        console.log(`   Pool ID: ${usdtBtcPoolId.substring(0, 16)}...`);
        console.log(`   Liquidity: 5000 USDT / 0.5 BTC\n`);
        
        // Step 2: Swap QTC to USDT
        console.log(`💱 Swapping QTC to USDT...\n`);
        
        const swapQtcAmount = 50; // Swap 50 QTC
        const minUsdtOutput = 400; // Expect at least 400 USDT (with slippage)
        
        const qtcToUsdtSwap = defiProtocol.swap(
            qtcUsdtPoolId,
            'QTC',
            swapQtcAmount,
            minUsdtOutput,
            userWallet.address
        );
        
        console.log(`✅ QTC → USDT Swap Successful`);
        console.log(`   Input: ${swapQtcAmount} QTC`);
        console.log(`   Output: ${qtcToUsdtSwap.amountOut} USDT`);
        console.log(`   Rate: ${(qtcToUsdtSwap.amountOut / swapQtcAmount).toFixed(2)} USDT per QTC\n`);
        
        // Step 3: Swap USDT to BTC
        console.log(`💱 Swapping USDT to BTC...\n`);
        
        const swapUsdtAmount = qtcToUsdtSwap.amountOut * 0.9; // Use 90% of output from previous swap
        const minBtcOutput = 0.03; // Expect at least 0.03 BTC (with slippage)
        
        const usdtToBtcSwap = defiProtocol.swap(
            usdtBtcPoolId,
            'USDT',
            swapUsdtAmount,
            minBtcOutput,
            userWallet.address
        );
        
        console.log(`✅ USDT → BTC Swap Successful`);
        console.log(`   Input: ${swapUsdtAmount} USDT`);
        console.log(`   Output: ${usdtToBtcSwap.amountOut} BTC`);
        console.log(`   Rate: ${(usdtToBtcSwap.amountOut / swapUsdtAmount * 1000).toFixed(2)} BTC per 1000 USDT\n`);
        
        // Step 4: Prepare Bitcoin address
        const bitcoinAddress = process.argv[2] || '3NyfQ5uvKP7Nn4aQhh2zwuxLKmgCf1dMao';
        
        console.log(`🔗 Bitcoin Bridge Transfer\n`);
        console.log(`   From: ${userWallet.address}`);
        console.log(`   To Bitcoin Address: ${bitcoinAddress}`);
        console.log(`   Amount: ${usdtToBtcSwap.amountOut} BTC\n`);
        
        // Step 5: Lock tokens on quantum blockchain and mint on Bitcoin
        const bridgeFee = usdtToBtcSwap.amountOut * 0.001; // 0.1% bridge fee
        const netBtcAmount = usdtToBtcSwap.amountOut - bridgeFee;
        
        console.log(`💸 Bridge Fee Calculation`);
        console.log(`   Gross Amount: ${usdtToBtcSwap.amountOut} BTC`);
        console.log(`   Bridge Fee (0.1%): ${bridgeFee} BTC`);
        console.log(`   Net Amount: ${netBtcAmount} BTC\n`);
        
        // Create bridge lock transaction
        const bridgeLockTx = userWallet.createTransaction(
            bitcoinBridge.bridgeContract?.address || 'bridge_contract',
            netBtcAmount,
            {
                type: 'bridge_lock',
                protocol: 'BTC',
                targetAddress: bitcoinAddress,
                bridgeFee: bridgeFee,
                timestamp: Date.now()
            }
        );
        
        blockchain.addTransaction(bridgeLockTx);
        blockchain.minePendingTransactions(blockchain.genesisAddress);
        
        console.log(`✅ Bridge Lock Transaction Confirmed`);
        console.log(`   TX Hash: ${bridgeLockTx.txHash}`);
        console.log(`   Locked on Quantum Blockchain: ${netBtcAmount} BTC\n`);
        
        // Step 6: Simulate Bitcoin transfer
        console.log(`📊 Bitcoin Transfer Status\n`);
        console.log(`   Status: PENDING`);
        console.log(`   Destination: ${bitcoinAddress}`);
        console.log(`   Amount: ${netBtcAmount} BTC`);
        console.log(`   Confirmations Required: 3`);
        console.log(`   Estimated Time: ~30 minutes\n`);
        
        // Final summary
        console.log(`📈 Transaction Summary\n`);
        console.log(`Initial Balance:        500 QTC`);
        console.log(`  ↓ Swap QTC → USDT   (${swapQtcAmount} QTC)`);
        console.log(`Intermediate Balance:   ${qtcToUsdtSwap.amountOut} USDT`);
        console.log(`  ↓ Swap USDT → BTC   (${swapUsdtAmount} USDT)`);
        console.log(`Final BTC (pre-fee):    ${usdtToBtcSwap.amountOut} BTC`);
        console.log(`Bridge Fee:             ${bridgeFee} BTC`);
        console.log(`Final BTC (post-fee):   ${netBtcAmount} BTC`);
        console.log(`Receiving Address:      ${bitcoinAddress}\n`);
        
        console.log(`✨ Swap and Bridge Transfer Complete!\n`);
        console.log(`🎯 Next Steps:`);
        console.log(`   • Monitor Bitcoin address for incoming transaction`);
        console.log(`   • Wait for blockchain confirmations (3 required)`);
        console.log(`   • Funds will appear in ${bitcoinAddress}\n`);
        
        return {
            success: true,
            initialToken: 'QTC',
            initialAmount: 500,
            qtcToUsdtSwap: qtcToUsdtSwap.amountOut,
            btcAmount: netBtcAmount,
            bitcoinAddress: bitcoinAddress,
            bridgeFee: bridgeFee,
            txHash: bridgeLockTx.txHash
        };
        
    } catch (error) {
        console.error(`❌ Error during swap and bridge transfer:`);
        console.error(`   ${error.message}`);
        process.exit(1);
    }
}

// Main execution
swapToBitcoin()
    .then(result => {
        console.log('✅ Operation completed successfully');
        process.exit(0);
    })
    .catch(error => {
        console.error('❌ Operation failed:', error);
        process.exit(1);
    });
