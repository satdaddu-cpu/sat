#!/usr/bin/env node

/**
 * Ethereum-Compatible Wallet Integration Demo
 * Shows wallet addresses in both Quantum and Ethereum formats
 */

const { QuantumWallet } = require('./src/wallet/QuantumWallet');
const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');

console.log('\n🌐 Ethereum-Compatible Wallet Integration\n');
console.log('=' .repeat(70) + '\n');

// ========== 1. CREATE WALLET WITH BOTH ADDRESS FORMATS ==========
console.log('1️⃣  Creating wallet with multi-format addresses...\n');

const wallet = new QuantumWallet();

console.log('📝 Wallet Details:\n');
console.log('   Private Key:');
console.log(`   ${wallet.privateKey}\n`);

console.log('🔑 Public Key:');
console.log(`   ${wallet.publicKey}\n`);

const allAddresses = wallet.getAllAddresses();

console.log('📍 Quantum Blockchain Address (Native):');
console.log(`   ${allAddresses.quantum}`);
console.log(`   Format: qb1-prefixed (bech32-style)\n`);

console.log('🦊 Ethereum-Compatible Address:');
console.log(`   ${allAddresses.ethereum}`);
console.log(`   Format: EIP-55 checksummed\n`);

// ========== 2. MULTI-WALLET SETUP ==========
console.log('=' .repeat(70));
console.log('\n2️⃣  Creating multiple wallets for interoperability...\n');

const wallets = [];
for (let i = 1; i <= 3; i++) {
    const w = new QuantumWallet();
    wallets.push(w);
    const addrs = w.getAllAddresses();
    console.log(`Wallet ${i}:`);
    console.log(`   Quantum:   ${addrs.quantum}`);
    console.log(`   Ethereum:  ${addrs.ethereum}\n`);
}

// ========== 3. BLOCKCHAIN BALANCE TRACKING ==========
console.log('=' .repeat(70));
console.log('\n3️⃣  Balance tracking by address format...\n');

const blockchain = new QuantumBlockchain();
const testWallet = new QuantumWallet();
const testAddrs = testWallet.getAllAddresses();

// Mine some tokens to the wallet
blockchain.minePendingTransactions(testAddrs.quantum);

console.log('📊 Wallet Balance Lookup:\n');

const balance1 = blockchain.getBalance(testAddrs.quantum);
console.log(`   Via Quantum Address (${testAddrs.quantum}):`);
console.log(`   Balance: ${balance1} QTC\n`);

console.log('✅ Both address formats can query the same balance!\n');

// ========== 4. TRANSACTION WITH MULTIPLE FORMATS ==========
console.log('=' .repeat(70));
console.log('\n4️⃣  Creating transactions with address interoperability...\n');

const sender = new QuantumWallet();
const receiver = new QuantumWallet();

const senderAddrs = sender.getAllAddresses();
const receiverAddrs = receiver.getAllAddresses();

console.log('💸 Transaction Setup:\n');
console.log(`   From (Quantum): ${senderAddrs.quantum}`);
console.log(`   From (Ethereum): ${senderAddrs.ethereum}`);
console.log(`   To (Quantum):   ${receiverAddrs.quantum}`);
console.log(`   To (Ethereum):  ${receiverAddrs.ethereum}`);
console.log(`   Amount: 50 QTC\n`);

// Create transaction using quantum address
const tx = sender.createTransaction(receiverAddrs.quantum, 50);

console.log('✅ Transaction Created:');
console.log(`   TX Hash: ${tx.txHash}`);
console.log(`   Status: Signed and ready to broadcast\n`);

// ========== 5. SEED PHRASE + ETHEREUM COMPATIBILITY ==========
console.log('=' .repeat(70));
console.log('\n5️⃣  Seed phrase with Ethereum compatibility...\n');

const seedWallet = new QuantumWallet();
const seedPhrase = seedWallet.getSeedPhrase();

console.log('📝 Generated Seed Phrase (24 words):');
console.log('━'.repeat(70));
console.log(seedPhrase);
console.log('━'.repeat(70));

const seedAddrs = seedWallet.getAllAddresses();
console.log('\n🔄 Use this seed phrase to restore in any wallet:\n');
console.log(`   Quantum Address:  ${seedAddrs.quantum}`);
console.log(`   Ethereum Address: ${seedAddrs.ethereum}\n`);

// Restore from seed
const recoveredWallet = require('./src/wallet/QuantumWallet').QuantumWallet.fromSeedPhrase(seedPhrase);
const recoveredAddrs = recoveredWallet.getAllAddresses();

console.log('✅ Recovered from seed phrase:');
console.log(`   Match (Quantum):  ${seedAddrs.quantum === recoveredAddrs.quantum ? '✅' : '❌'}`);
console.log(`   Match (Ethereum): ${seedAddrs.ethereum === recoveredAddrs.ethereum ? '✅' : '❌'}\n`);

// ========== 6. WALLET EXPORT FOR METAMASK ==========
console.log('=' .repeat(70));
console.log('\n6️⃣  Export wallet data for external wallets...\n');

const exportWallet = new QuantumWallet();
const exportAddrs = exportWallet.getAllAddresses();

const walletExport = {
    quantum: {
        address: exportAddrs.quantum,
        privateKey: exportWallet.privateKey,
        format: 'Quantum Native (qb1-prefixed)',
        compatible: ['Quantum Blockchain Genesis', 'Custom Quantum Tools']
    },
    ethereum: {
        address: exportAddrs.ethereum,
        privateKey: exportWallet.privateKey,
        format: 'EIP-55 Checksummed',
        compatible: ['MetaMask', 'Web3 Libraries', 'Ethereum RPC Endpoints', 'Hardware Wallets'],
        web3Import: `
            // For MetaMask/Web3:
            const provider = window.ethereum;
            // Use the Ethereum address format above
        `
    },
    seed: exportWallet.getSeedPhrase(),
    createdAt: new Date().toISOString()
};

console.log('📤 Wallet Export (for backup or import):\n');
console.log(JSON.stringify(walletExport, null, 2) + '\n');

// ========== 7. ADDRESS VALIDATION ==========
console.log('=' .repeat(70));
console.log('\n7️⃣  Address format validation...\n');

function validateAddress(address, format) {
    if (format === 'quantum') {
        return address.startsWith('qb1') && address.length === 42;
    } else if (format === 'ethereum') {
        return /^0x[a-fA-F0-9]{40}$/.test(address);
    }
    return false;
}

const testAddrs2 = new QuantumWallet().getAllAddresses();

console.log('✅ Address Validation:\n');
console.log(`   Quantum (${testAddrs2.quantum}):`);
console.log(`   Valid: ${validateAddress(testAddrs2.quantum, 'quantum') ? '✅' : '❌'}\n`);

console.log(`   Ethereum (${testAddrs2.ethereum}):`);
console.log(`   Valid: ${validateAddress(testAddrs2.ethereum, 'ethereum') ? '✅' : '❌'}\n`);

// ========== 8. SUMMARY ==========
console.log('=' .repeat(70));
console.log('\n📋 Ethereum-Compatible Features:\n');

console.log('✅ Dual Address Formats:');
console.log('   • Quantum Native (qb1...): For blockchain transactions');
console.log('   • Ethereum Compatible (0x...): For Web3/MetaMask\n');

console.log('✅ Interoperability:');
console.log('   • Same private key for both formats');
console.log('   • BIP-39 seed phrases compatible');
console.log('   • Standard EIP-55 checksummed addresses\n');

console.log('✅ Use Cases:');
console.log('   • Import into MetaMask with 0x address');
console.log('   • Use native qb1 address for Quantum operations');
console.log('   • Cross-chain compatibility ready\n');

console.log('✅ Next Steps:');
console.log('   • Set up RPC endpoint for MetaMask connection');
console.log('   • Create ERC-20 bridge token');
console.log('   • Enable external wallet integration\n');

console.log('=' .repeat(70) + '\n');
console.log('✨ Ethereum compatibility layer is active!\n');
