const { QuantumBlock, QuantumBlockchain } = require('../src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('../src/wallet/QuantumWallet');

describe('QuantumBlockchain additional coverage', () => {
  let blockchain;

  beforeEach(() => {
    blockchain = new QuantumBlockchain();
    blockchain.difficulty = 1;
  });

  test('should reject transactions with missing addresses', () => {
    expect(() => blockchain.addTransaction({ fromAddress: null, amount: 10 })).toThrow(
      'Transaction must include from and to address'
    );
  });

  test('should reject transactions when validation fails', () => {
    const tx = { fromAddress: 'a', toAddress: 'b', amount: 10, signature: 'sig' };
    const spy = jest.spyOn(blockchain, 'isTransactionValid').mockReturnValue(false);

    expect(() => blockchain.addTransaction(tx)).toThrow('Cannot add invalid transaction to chain');
    expect(spy).toHaveBeenCalledWith(tx);
  });

  test('transaction validation should throw on missing signature for regular tx', () => {
    expect(() =>
      blockchain.isTransactionValid({
        fromAddress: 'sender',
        toAddress: 'recipient',
        amount: 1
      })
    ).toThrow('No signature in this transaction');
  });

  test('chain validation should detect tampered hashes and broken links', () => {
    const wallet = new QuantumWallet();
    blockchain.minePendingTransactions(wallet.address);
    const txValidationSpy = jest.spyOn(blockchain, 'isTransactionValid').mockReturnValue(true);

    expect(blockchain.isChainValid()).toBe(true);

    blockchain.chain[1].hash = 'tampered';
    expect(blockchain.isChainValid()).toBe(false);

    blockchain.chain[1].hash = blockchain.chain[1].calculateHash();
    blockchain.chain[1].previousHash = 'wrong_previous_hash';
    expect(blockchain.isChainValid()).toBe(false);
    txValidationSpy.mockRestore();
  });

  test('transaction history should return empty when no transactions exist for address', () => {
    const address = 'qb1nohistory';
    const history = blockchain.getTransactionHistory(address);

    expect(history).toEqual([]);
    expect(blockchain.transactionIndex.has(address)).toBe(false);
  });

  test('quantum block hash should change when nonce changes', () => {
    const block = new QuantumBlock(1, 'prev', Date.now(), { transactions: [] }, 'proof');
    const originalHash = block.hash;
    block.nonce += 1;
    block.hash = block.calculateHash();

    expect(block.hash).not.toBe(originalHash);
  });
});
