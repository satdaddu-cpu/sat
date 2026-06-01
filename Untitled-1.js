#!/usr/bin/env node

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');

async function sendTokens() {
  const blockchain = new QuantumBlockchain();
  const tokenAmount = 390;
  const sourceAddress = blockchain.genesisAddress; // or your wallet address
  const destinationAddress = '0x43DaF28EC636786CBa0661e309b70588B2990519';

  const genesisWallet = new QuantumWallet();
  genesisWallet.address = sourceAddress;

  const transferTx = genesisWallet.createTransaction(
    destinationAddress,
    tokenAmount,
    {
      type: 'token_transfer',
      sourceAddress,
      destinationAddress,
      amount: tokenAmount,
      timestamp: Date.now(),
      description: '390 QTC swap/send'
    }
  );

  blockchain.addTransaction(transferTx);
  blockchain.minePendingTransactions(sourceAddress);

  console.log(`✅ Sent ${tokenAmount} QTC to ${destinationAddress}`);
}

sendTokens();