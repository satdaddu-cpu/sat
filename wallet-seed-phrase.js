#!/usr/bin/env node

/**
 * Quantum Wallet - BIP-39 Seed Phrase Demo
 * Shows how to create, backup, and recover wallets using seed phrases
 */

const { QuantumWallet } = require('./src/wallet/QuantumWallet');

console.log('🔐 Quantum Wallet - BIP-39 Seed Phrase Demo\n');
console.log('=' .repeat(60) + '\n');

// ========== 1. CREATE NEW WALLET WITH SEED PHRASE ==========
console.log('1️⃣  Creating a NEW wallet with seed phrase...\n');

const wallet1 = new QuantumWallet();

console.log('📝 Your Seed Phrase (24 words):');
console.log('━'.repeat(60));
console.log(wallet1.getSeedPhrase());
console.log('━'.repeat(60));
console.log('\n⚠️  SAVE THIS SEED PHRASE SECURELY!');
console.log('   It can be used to recover your wallet and access all your funds.\n');

console.log('💰 Wallet Address:');
console.log(`   ${wallet1.address}\n`);

console.log('🔑 Private Key:');
console.log(`   ${wallet1.privateKey}\n`);

// ========== 2. EXPORT FOR BACKUP ==========
console.log('=' .repeat(60));
console.log('\n2️⃣  Exporting wallet for backup...\n');

const backup = wallet1.exportForBackup();
console.log('📦 Backup Data (save to secure location):');
console.log(JSON.stringify(backup, null, 2));
console.log('\n');

// ========== 3. RECOVER FROM SEED PHRASE ==========
console.log('=' .repeat(60));
console.log('\n3️⃣  Recovering wallet from seed phrase...\n');

console.log('🔄 Using the same seed phrase to recover wallet...\n');

const wallet2 = QuantumWallet.fromSeedPhrase(wallet1.getSeedPhrase());

console.log('✅ Wallet Recovered!');
console.log(`   Address: ${wallet2.address}`);
console.log(`   Private Key: ${wallet2.privateKey}`);
console.log(`   Match: ${wallet2.address === wallet1.address ? '✅ YES' : '❌ NO'}\n`);

// ========== 4. CREATE WITH CUSTOM SEED ==========
console.log('=' .repeat(60));
console.log('\n4️⃣  Creating wallet from custom 12-word seed phrase...\n');

const customSeed = QuantumWallet.generateNewSeedPhrase(12);
console.log('📝 Generated 12-word seed phrase:');
console.log(`   ${customSeed}\n`);

const wallet3 = QuantumWallet.fromSeedPhrase(customSeed);
console.log('💰 Created wallet from 12-word phrase:');
console.log(`   Address: ${wallet3.address}\n`);

// ========== 5. INVALID SEED PHRASE ==========
console.log('=' .repeat(60));
console.log('\n5️⃣  Testing invalid seed phrase handling...\n');

try {
    const invalidWallet = QuantumWallet.fromSeedPhrase('invalid seed phrase words here');
    console.log('❌ Should have failed!');
} catch (error) {
    console.log(`✅ Correctly caught error: "${error.message}"\n`);
}

// ========== 6. SUMMARY ==========
console.log('=' .repeat(60));
console.log('\n📋 Summary:\n');

console.log('✅ Features Added:');
console.log('   • Generate 24-word or 12-word BIP-39 seed phrases');
console.log('   • Create wallets from seed phrases');
console.log('   • Recover wallets using seed phrases');
console.log('   • Export wallet data for backup');
console.log('   • Seed phrase validation\n');

console.log('🔒 Security Notes:');
console.log('   • Seed phrases are cryptographically secure');
console.log('   • Never share your seed phrase');
console.log('   • Store offline in a safe place (hardware wallet, paper, etc.)');
console.log('   • Same seed = same wallet forever\n');

console.log('💡 Usage Examples:\n');

console.log('   // Create new wallet with seed phrase');
console.log('   const wallet = new QuantumWallet();\n');

console.log('   // Create wallet from existing seed phrase');
console.log('   const wallet = QuantumWallet.fromSeedPhrase(seedPhrase);\n');

console.log('   // Generate seed phrase');
console.log('   const seed = QuantumWallet.generateNewSeedPhrase(24);\n');

console.log('   // Get seed phrase from wallet');
console.log('   const backup = wallet.getSeedPhrase();\n');

console.log('   // Full backup export');
console.log('   const fullBackup = wallet.exportForBackup();\n');

console.log('=' .repeat(60));
console.log('\n✨ Seed phrase support is now fully integrated!\n');
