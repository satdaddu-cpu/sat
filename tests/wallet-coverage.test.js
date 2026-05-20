const { QuantumTransaction, QuantumWallet } = require('../src/wallet/QuantumWallet');

describe('QuantumWallet and QuantumTransaction additional coverage', () => {
  test('should throw when signing key does not match transaction sender', () => {
    const tx = new QuantumTransaction('sender_address', 'recipient', 10);

    expect(() => tx.signTransaction({ address: 'other_address' })).toThrow(
      'You cannot sign transactions for other wallets!'
    );
  });

  test('should support elliptic-style signing keys', () => {
    const tx = new QuantumTransaction('sender_hex', 'recipient', 10);
    const signingKey = {
      getPublic: jest.fn(() => 'sender_hex'),
      sign: jest.fn(() => ({
        toDER: jest.fn(() => 'der_signature_hex')
      }))
    };

    tx.signTransaction(signingKey);

    expect(tx.signature).toBe('der_signature_hex');
    expect(tx.quantumProof).toBeDefined();
  });

  test('should validate coinbase transactions and reject unsigned regular transactions', () => {
    const coinbaseTx = new QuantumTransaction(null, 'recipient', 50);
    expect(coinbaseTx.isValid()).toBe(true);

    const regularTx = new QuantumTransaction('sender', 'recipient', 10);
    expect(() => regularTx.isValid()).toThrow('No signature in this transaction');
  });

  test('wallet balance and history methods should proxy to blockchain', () => {
    const mockPrivateKey = 'a'.repeat(64);
    const wallet = new QuantumWallet(mockPrivateKey);
    const blockchain = {
      getBalance: jest.fn(() => 123),
      getTransactionHistory: jest.fn(() => [{ amount: 10 }])
    };

    expect(wallet.getBalance(blockchain)).toBe(123);
    expect(wallet.getTransactionHistory(blockchain)).toEqual([{ amount: 10 }]);
    expect(blockchain.getBalance).toHaveBeenCalledWith(wallet.address);
    expect(blockchain.getTransactionHistory).toHaveBeenCalledWith(wallet.address);
  });
});
