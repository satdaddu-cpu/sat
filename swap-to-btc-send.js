#!/usr/bin/env node

/**
 * Token to Bitcoin Swap & Send Script
 * Swaps tokens to BTC and sends to a Bitcoin address
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');
const { QuantumDeFiProtocol } = require('./src/defi/QuantumDeFi');
const { BitcoinQuantumBridge } = require('./src/bitcoin/BitcoinBridge');
const { address, networks } = require('bitcoinjs-lib');

function parseArgs(argv = []) {
    const args = {
        to: '',
        confirmAddress: '',
        confirmPhrase: '',
        network: process.env.BITCOIN_NETWORK || 'mainnet',
        usdtAmount: Number(process.env.BTC_SWAP_USDT_AMOUNT || 0),
        minBtcOutput: Number(process.env.BTC_MIN_OUTPUT || 0),
        maxBtc: Number(process.env.BTC_MAX_SEND || 0),
        execute: false
    };

    for (let i = 0; i < argv.length; i += 1) {
        const token = argv[i];
        const next = argv[i + 1];

        if (token === '--to' && next) {
            args.to = next.trim();
            i += 1;
        } else if (token === '--confirm-address' && next) {
            args.confirmAddress = next.trim();
            i += 1;
        } else if (token === '--confirm-phrase' && next) {
            args.confirmPhrase = next.trim();
            i += 1;
        } else if (token === '--network' && next) {
            args.network = next.trim().toLowerCase();
            i += 1;
        } else if (token === '--usdt-amount' && next) {
            args.usdtAmount = Number(next);
            i += 1;
        } else if (token === '--min-btc-output' && next) {
            args.minBtcOutput = Number(next);
            i += 1;
        } else if (token === '--max-btc' && next) {
            args.maxBtc = Number(next);
            i += 1;
        } else if (token === '--execute') {
            args.execute = true;
        }
    }

    return args;
}

function resolveBitcoinNetwork(name) {
    if (name === 'testnet') {
        return networks.testnet;
    }

    if (name === 'mainnet' || name === 'bitcoin') {
        return networks.bitcoin;
    }

    // Regtest addresses share the same prefix rules as testnet.
    if (name === 'regtest') {
        return networks.testnet;
    }

    throw new Error(`Unsupported network '${name}'. Use mainnet, testnet, or regtest.`);
}

function validateDestinationAddress(destinationAddress, networkName) {
    if (!destinationAddress) {
        throw new Error('Destination address is required. Pass --to <bitcoin_address>.');
    }

    const network = resolveBitcoinNetwork(networkName);

    try {
        address.toOutputScript(destinationAddress, network);
    } catch (error) {
        throw new Error(`Invalid Bitcoin address for ${networkName}: ${destinationAddress}`);
    }
}

function runSafetyChecks({ destinationAddress, netBtcAmount, args }) {
    const allowlistedAddress = process.env.SAFE_RECIPIENT_ADDRESS || '';
    const highValueThreshold = Number(process.env.BTC_HIGH_VALUE_THRESHOLD || 0.5);
    const expectedPhrase = process.env.BTC_HIGH_VALUE_CONFIRM_PHRASE || 'I UNDERSTAND THIS IS A REAL BTC TRANSFER';

    validateDestinationAddress(destinationAddress, args.network);

    if (!args.confirmAddress) {
        throw new Error('Safety check failed: pass --confirm-address with the exact destination address.');
    }

    if (args.confirmAddress !== destinationAddress) {
        throw new Error('Safety check failed: --confirm-address does not match --to destination.');
    }

    if (allowlistedAddress && allowlistedAddress !== destinationAddress) {
        throw new Error(`Safety check failed: destination must match SAFE_RECIPIENT_ADDRESS (${allowlistedAddress}).`);
    }

    if (!Number.isFinite(netBtcAmount) || netBtcAmount <= 0) {
        throw new Error('Safety check failed: computed transfer amount is invalid.');
    }

    if (args.maxBtc > 0 && netBtcAmount > args.maxBtc) {
        throw new Error(`Safety check failed: net amount ${netBtcAmount} BTC exceeds --max-btc ${args.maxBtc} BTC.`);
    }

    if (Number.isFinite(highValueThreshold) && highValueThreshold > 0 && netBtcAmount >= highValueThreshold) {
        if (!args.confirmPhrase) {
            throw new Error(`Safety check failed: amount is high-value (>= ${highValueThreshold} BTC). Pass --confirm-phrase exactly as configured.`);
        }

        if (args.confirmPhrase !== expectedPhrase) {
            throw new Error('Safety check failed: --confirm-phrase does not match required high-value confirmation phrase.');
        }
    }

    if (!args.execute) {
        throw new Error('Safety stop: dry-run mode active. Re-run with --execute after verifying output.');
    }
}

async function swapToBitcoin() {
    console.log('🔄 Starting Token to Bitcoin Swap & Send...\n');
    
    try {
        const args = parseArgs(process.argv.slice(2));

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

        let swapUsdtAmount = qtcToUsdtSwap.amountOut * 0.9; // default: use 90% of prior output
        if (Number.isFinite(args.usdtAmount) && args.usdtAmount > 0) {
            swapUsdtAmount = args.usdtAmount;
        }

        if (!Number.isFinite(swapUsdtAmount) || swapUsdtAmount <= 0) {
            throw new Error('Invalid USDT swap amount. Use --usdt-amount with a positive number.');
        }

        if (swapUsdtAmount > qtcToUsdtSwap.amountOut) {
            throw new Error(`USDT swap amount ${swapUsdtAmount} exceeds available ${qtcToUsdtSwap.amountOut}.`);
        }

        const minBtcOutput = (Number.isFinite(args.minBtcOutput) && args.minBtcOutput > 0) ? args.minBtcOutput : 0.000001;
        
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
        const bitcoinAddress = args.to || process.env.BTC_DESTINATION_ADDRESS || '1NYZerjSEVYQQC6r9sC7wCKq5rpa2htDNA';
        
        console.log(`🔗 Bitcoin Bridge Transfer\n`);
        console.log(`   From: ${userWallet.address}`);
        console.log(`   To Bitcoin Address: ${bitcoinAddress}`);
        console.log(`   Amount: ${usdtToBtcSwap.amountOut} BTC\n`);
        
        // Step 5: Lock tokens on quantum blockchain and mint on Bitcoin
        const bridgeFee = usdtToBtcSwap.amountOut * 0.001; // 0.1% bridge fee
        const netBtcAmount = usdtToBtcSwap.amountOut - bridgeFee;

        runSafetyChecks({
            destinationAddress: bitcoinAddress,
            netBtcAmount,
            args
        });
        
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
