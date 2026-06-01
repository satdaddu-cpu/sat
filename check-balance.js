#!/usr/bin/env node

/**
 * Wallet Balance Checker
 * Displays all wallet balances on the quantum blockchain
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');

async function checkBalances() {
    console.log('💰 QUANTUM BLOCKCHAIN WALLET BALANCES\n');
    console.log('='.repeat(70) + '\n');
    
    try {
        const blockchain = new QuantumBlockchain();
        
        // Genesis wallet
        const genesisWallet = new QuantumWallet();
        genesisWallet.address = blockchain.genesisAddress;
        
        const genesisBalance = blockchain.getBalance(genesisWallet.address);
        
        console.log('👑 GENESIS ADDRESS:\n');
        console.log(`   Address: ${genesisWallet.address}`);
        console.log(`   Balance: ${genesisBalance} QTC\n`);
        
        // Get all unique addresses from blockchain
        const addressBalances = new Map();
        
        blockchain.chain.forEach((block, blockIndex) => {
            if (block.transactions) {
                block.transactions.forEach(tx => {
                    // Add sender balance
                    if (tx.fromAddress && tx.fromAddress !== null) {
                        if (!addressBalances.has(tx.fromAddress)) {
                            addressBalances.set(tx.fromAddress, 0);
                        }
                        addressBalances.set(tx.fromAddress, addressBalances.get(tx.fromAddress) - tx.amount);
                    }
                    
                    // Add receiver balance
                    if (tx.toAddress) {
                        if (!addressBalances.has(tx.toAddress)) {
                            addressBalances.set(tx.toAddress, 0);
                        }
                        addressBalances.set(tx.toAddress, addressBalances.get(tx.toAddress) + tx.amount);
                    }
                });
            }
        });
        
        // Sort by balance descending
        const sortedAddresses = Array.from(addressBalances.entries())
            .sort((a, b) => b[1] - a[1]);
        
        console.log('📊 ALL WALLETS:\n');
        
        if (sortedAddresses.length === 0) {
            console.log('   No transactions yet.\n');
        } else {
            sortedAddresses.forEach((entry, index) => {
                const [address, balance] = entry;
                const balanceFormatted = balance.toFixed(2);
                const isGenesis = address === genesisWallet.address;
                const label = isGenesis ? '👑 Genesis' : `Wallet ${index}`;
                
                console.log(`${index + 1}. ${label}`);
                console.log(`   Address: ${address.substring(0, 30)}...`);
                console.log(`   Balance: ${balanceFormatted} QTC\n`);
            });
        }
        
        // Calculate totals
        const totalBalance = Array.from(addressBalances.values()).reduce((a, b) => a + b, 0);
        
        console.log('='.repeat(70));
        console.log('\n📈 SUMMARY:\n');
        console.log(`Total Wallets: ${sortedAddresses.length}`);
        console.log(`Total Balance: ${totalBalance.toFixed(2)} QTC`);
        console.log(`Blocks: ${blockchain.chain.length}`);
        console.log(`Total Transactions: ${blockchain.chain.reduce((sum, block) => sum + (block.transactions ? block.transactions.length : 0), 0)}\n`);
        
        console.log('='.repeat(70) + '\n');
        
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        process.exit(1);
    }
}

checkBalances()
    .then(() => process.exit(0))
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
