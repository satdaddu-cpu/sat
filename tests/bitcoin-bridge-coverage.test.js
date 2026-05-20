const { BitcoinQuantumBridge } = require('../src/bitcoin/BitcoinBridge');

describe('BitcoinQuantumBridge additional coverage', () => {
  let blockchain;
  let bridge;

  beforeEach(async () => {
    blockchain = {
      addTransaction: jest.fn(),
      getBalance: jest.fn(() => 1000)
    };
    bridge = new BitcoinQuantumBridge(blockchain);
    await bridge.initializeBridge();
  });

  test('should reject invalid genesis bech32 address during initialization', async () => {
    const invalidBridge = new BitcoinQuantumBridge(blockchain);
    invalidBridge.genesisAddress = 'invalid_address';

    await expect(invalidBridge.initializeBridge()).rejects.toThrow('Invalid Bitcoin address format');
  });

  test('should fail lock and mint when bitcoin tx verification fails', async () => {
    jest.spyOn(bridge, 'verifyBitcoinTransaction').mockResolvedValue(false);

    await expect(bridge.lockBitcoinAndMint('0'.repeat(64), 1, 'qb1recipient')).rejects.toThrow(
      'Invalid Bitcoin transaction'
    );
  });

  test('should burn quantum and unlock bitcoin when balance is sufficient', async () => {
    jest.spyOn(bridge, 'createBitcoinTransaction').mockResolvedValue('f'.repeat(64));
    blockchain.addTransaction.mockImplementation(() => {});

    const result = await bridge.burnQuantumAndUnlock(
      'qb1sender',
      10,
      'bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h'
    );

    expect(result.transferId).toBeDefined();
    expect(result.unlockAmount).toBeCloseTo(10 * (1 - bridge.bridgeFee), 8);
    expect(result.bitcoinTxHash).toBe('f'.repeat(64));
    expect(blockchain.addTransaction).toHaveBeenCalled();
    expect(bridge.pendingTransfers.size).toBe(1);
  });

  test('should expose transfer history and fallback to empty history', () => {
    bridge.indexTransferByAddress('qb1addr', {
      transferId: 't1',
      type: 'bitcoin_to_quantum',
      amount: 1,
      mintAmount: 0.999,
      timestamp: Date.now(),
      status: 'locked'
    });

    expect(bridge.getTransferHistory('qb1addr').length).toBe(1);
    expect(bridge.getTransferHistory('qb1missing')).toEqual([]);
  });

  test('should support pause and unpause state', () => {
    expect(bridge.isBridgePaused()).toBe(false);
    bridge.pauseBridge();
    expect(bridge.isBridgePaused()).toBe(true);
    bridge.unpauseBridge();
    expect(bridge.isBridgePaused()).toBe(false);
  });

  test('should verify bitcoin tx and return simulated address info', async () => {
    expect(await bridge.verifyBitcoinTransaction('short', 1)).toBe(false);
    expect(await bridge.verifyBitcoinTransaction('0'.repeat(64), 0)).toBe(false);

    const info = await bridge.getBitcoinAddressInfo();
    expect(info.address).toBe(bridge.genesisAddress);
    expect(info.transactions.length).toBeGreaterThan(0);
  });
});
