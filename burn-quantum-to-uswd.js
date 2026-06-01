#!/usr/bin/env node

/**
 * Burn Quantum and unlock USWD stablecoin
 * This script creates a new ETH-compatible wallet seed phrase,
 * funds the wallet with enough QTC, and burns QTC to mint 40 USWD.
 */

require('dotenv').config();
const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');
const { StablecoinBridge } = require('./src/defi/StablecoinBridge');

async function main() {
    console.log('🔐 Generating ETH-compatible wallet and unlocking 40 USWD');

    const userWallet = new QuantumWallet();
    const thyar7Wallet = new QuantumWallet();
    const seedPhrase = userWallet.getSeedPhrase();
    const ethAddress = userWallet.generateEthereumAddress();
    const thyar7EthAddress = thyar7Wallet.generateEthereumAddress();

    console.log('\n=== Generated Wallet ===');
    console.log(`Seed Phrase: ${seedPhrase}`);
    console.log(`ETH Address: ${ethAddress}`);
    console.log(`QTC Address: ${userWallet.address}`);

    console.log('\n=== Target Wallet (thyar7) ===');
    console.log(`Wallet Label: thyar7`);
    console.log(`ETH Address: ${thyar7EthAddress}`);
    console.log(`QTC Address: ${thyar7Wallet.address}`);

    // Initialize blockchain and bridge
    const blockchain = new QuantumBlockchain();
    const stablecoinBridge = new StablecoinBridge(blockchain);

    // Fund the user wallet with enough QTC from genesis simulation
    const fundingAmount = 100;
    const fundingTx = {
        fromAddress: null,
        toAddress: userWallet.address,
        amount: fundingAmount,
        type: 'genesis_mint',
        timestamp: Date.now()
    };

    blockchain.addTransaction(fundingTx);
    await blockchain.minePendingTransactions(blockchain.genesisAddress);

    console.log(`\n✅ Funded wallet with ${fundingAmount} QTC`);
    console.log(`Sender balance: ${blockchain.getBalance(userWallet.address)} QTC`);

    const targetStablecoin = 40;
    const result = await stablecoinBridge.burnQuantumToMintStablecoin(
        userWallet.address,
        thyar7Wallet.address,
        targetStablecoin,
        'USWD'
    );

    await blockchain.minePendingTransactions(blockchain.genesisAddress);

    console.log('\n=== Burn Result ===');
    console.log(`Burned QTC: ${result.burnAmount.toFixed(6)} QTC`);
    console.log(`USWD Minted: ${result.stablecoinMinted} USWD`);
    console.log(`Bridge Fee: ${result.fee.toFixed(6)} QTC`);
    console.log(`Stablecoin Recipient: ${result.stablecoinRecipient}`);
    console.log(`Transfer ID: ${result.transferId}`);

    console.log(`\nFinal USWD Balance for thyar7: ${stablecoinBridge.getStablecoinBalance(thyar7Wallet.address, 'USWD')} USWD`);
    console.log(`Final QTC Balance for sender: ${blockchain.getBalance(userWallet.address)} QTC`);
}

main().catch(error => {
    console.error('Error:', error.message);
    process.exit(1);
});
