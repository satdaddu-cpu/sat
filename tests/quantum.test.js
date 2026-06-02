const QuantumGenesisApp = require('../src/index');
const { QuantumWallet } = require('../src/wallet/QuantumWallet');
const { getGenesisBitcoinAddress } = require('../src/config/genesis');

describe('Quantum Blockchain Genesis', () => {
  let app;

  beforeAll(() => {
    app = new QuantumGenesisApp();
  });

  describe('Blockchain Core', () => {
    test('should initialize with genesis block', () => {
      expect(app.blockchain.chain.length).toBe(1);
      expect(app.blockchain.chain[0].index).toBe(0);
      expect(app.blockchain.genesisAddress).toBe(getGenesisBitcoinAddress());
      expect(app.blockchain.chain[0].data.bitcoinAddress).toBe(app.blockchain.genesisAddress);
    });

    test('should create valid transactions', () => {
      const wallet1 = new QuantumWallet();
      const wallet2 = new QuantumWallet();
      
      const transaction = wallet1.createTransaction(wallet2.address, 50);
      
      expect(transaction.fromAddress).toBe(wallet1.address);
      expect(transaction.toAddress).toBe(wallet2.address);
      expect(transaction.amount).toBe(50);
      expect(transaction.signature).toBeDefined();
    });

    test('should mine blocks successfully', () => {
      const wallet = new QuantumWallet();
      const initialLength = app.blockchain.chain.length;
      
      app.blockchain.minePendingTransactions(wallet.address);
      
      expect(app.blockchain.chain.length).toBe(initialLength + 1);
    });

    test('should make mining revenue include transaction fees', () => {
      const sender = new QuantumWallet();
      const recipient = new QuantumWallet();
      const miner = new QuantumWallet();

      const transaction = sender.createTransaction(recipient.address, 50);
      app.blockchain.addTransaction(transaction);

      const expectedFee = app.blockchain.pendingTransactions[0].fee;
      const projectedRevenue = app.blockchain.calculatePendingMiningRevenue();

      expect(projectedRevenue.fees).toBe(expectedFee);
      expect(projectedRevenue.total).toBe(app.blockchain.miningReward + expectedFee);

      app.blockchain.minePendingTransactions(miner.address);

      expect(app.blockchain.getBalance(miner.address)).toBe(projectedRevenue.total);
    });

    test('should charge transaction fees to the sender balance', () => {
      const sender = new QuantumWallet();
      const recipient = new QuantumWallet();
      const miner = new QuantumWallet();

      app.blockchain.minePendingTransactions(sender.address);

      const transaction = sender.createTransaction(recipient.address, 25);
      app.blockchain.addTransaction(transaction);

      const queuedFee = app.blockchain.pendingTransactions[0].fee;

      app.blockchain.minePendingTransactions(miner.address);

      expect(app.blockchain.getBalance(sender.address)).toBe(app.blockchain.miningReward - 25 - queuedFee);
      expect(app.blockchain.getBalance(recipient.address)).toBe(25);
      expect(app.blockchain.getBalance(miner.address)).toBe(app.blockchain.miningReward + queuedFee);
    });

    test('should increase transaction fees when pending congestion grows', () => {
      const sender = new QuantumWallet();
      const recipient = new QuantumWallet();
      const transaction = sender.createTransaction(recipient.address, 50);

      const lowCongestionFee = app.blockchain.calculateTransactionFee(transaction);

      app.blockchain.pendingTransactions = Array.from({ length: app.blockchain.congestionTarget }, (_, index) => ({
        fromAddress: `qb1sender${index}`,
        toAddress: `qb1recipient${index}`,
        amount: 5,
        fee: app.blockchain.minimumTransactionFee,
        signature: 'queued-signature'
      }));

      const highCongestionFee = app.blockchain.calculateTransactionFee(transaction);

      expect(highCongestionFee).toBeGreaterThan(lowCongestionFee);
      expect(app.blockchain.getCongestionMultiplier()).toBeGreaterThan(1);

      app.blockchain.pendingTransactions = [];
    });

    test('should prefer higher fee bids when block capacity is limited', () => {
      app.blockchain.pendingTransactions = [];

      for (let index = 0; index < app.blockchain.maxTransactionsPerBlock + 1; index++) {
        const sender = new QuantumWallet();
        const recipient = new QuantumWallet();
        const transaction = sender.createTransaction(recipient.address, 10, {
          feeMarket: {
            maxFeeRate: 0.02 + (index * 0.01),
            priorityFeeRate: index * 0.002
          }
        });

        app.blockchain.addTransaction(transaction);
      }

      const selectedTransactions = app.blockchain.selectTransactionsForBlock();
      const lowestSelectedRate = Math.min(...selectedTransactions.map((transaction) => transaction.feeRate));
      const omittedTransaction = app.blockchain.pendingTransactions.find((transaction) => !selectedTransactions.includes(transaction));

      expect(selectedTransactions).toHaveLength(app.blockchain.maxTransactionsPerBlock);
      expect(omittedTransaction.feeRate).toBeLessThan(lowestSelectedRate);

      app.blockchain.pendingTransactions = [];
    });

    test('should simulate miner competition from expected net profit', () => {
      app.blockchain.pendingTransactions = [];

      const sender = new QuantumWallet();
      const recipient = new QuantumWallet();
      const transaction = sender.createTransaction(recipient.address, 40, {
        feeMarket: {
          maxFeeRate: 0.04,
          priorityFeeRate: 0.01
        }
      });

      app.blockchain.addTransaction(transaction);

      const competition = app.blockchain.simulateMinerCompetition([
        { address: 'minerA', hashPower: 8, efficiency: 1, operatingCost: 10 },
        { address: 'minerB', hashPower: 2, efficiency: 1, operatingCost: 1 }
      ]);

      expect(competition.winner.address).toBe('minerA');
      expect(competition.candidates[0].expectedNetProfit).toBeGreaterThan(competition.candidates[1].expectedNetProfit);

      app.blockchain.pendingTransactions = [];
    });

    test('should reject underpriced transactions during congestion', () => {
      app.blockchain.pendingTransactions = Array.from({ length: app.blockchain.congestionTarget }, (_, index) => ({
        fromAddress: `qb1sender${index}`,
        toAddress: `qb1recipient${index}`,
        amount: 5,
        fee: 1,
        feeRate: 0.2,
        maxFeeRate: 0.2,
        priorityFeeRate: 0.01,
        marketRequiredFeeRate: 0.05,
        signature: 'queued-signature'
      }));

      const sender = new QuantumWallet();
      const recipient = new QuantumWallet();
      const transaction = sender.createTransaction(recipient.address, 20, {
        feeMarket: {
          maxFeeRate: app.blockchain.baseTransactionFeeRate,
          priorityFeeRate: 0
        }
      });

      expect(() => {
        app.blockchain.addTransaction(transaction);
      }).toThrow('Transaction fee bid below current market rate');

      app.blockchain.pendingTransactions = [];
    });

    test('should expose mining economics in blockchain info endpoint', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/blockchain/info');
      const handler = routeLayer.route.stack[0].handle;
      const json = jest.fn();

      handler({ query: {} }, { json });

      expect(json).toHaveBeenCalledWith(expect.objectContaining({
        miningEconomics: expect.objectContaining({
          miningReward: app.blockchain.miningReward,
          blockCapacity: app.blockchain.maxTransactionsPerBlock,
          pendingRevenue: expect.objectContaining({
            reward: app.blockchain.miningReward,
            total: expect.any(Number)
          })
        })
      }));
    });

    test('should bootstrap workflow wallets through API', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/blockchain/workflow/bootstrap');
      const handler = routeLayer.route.stack[0].handle;
      const json = jest.fn();

      handler({ body: {} }, { json, status: jest.fn() });

      const payload = json.mock.calls[0][0];
      expect(payload.success).toBe(true);
      expect(payload.participants.sender.address).toContain('qb1');
      expect(payload.participants.recipient.address).toContain('qb1');
      expect(payload.participants.miner.address).toContain('qb1');
      expect(payload.balances.sender).toBeGreaterThan(0);
    });

    test('should run burst simulation through API', async () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/blockchain/simulate-burst');
      const handler = routeLayer.route.stack[0].handle;
      const json = jest.fn();

      await handler({ body: { transactionCount: 10, amount: 5, autoMine: true } }, { json, status: jest.fn() });

      const payload = json.mock.calls[0][0];
      expect(payload.success).toBe(true);
      expect(payload.requestedTransactions).toBe(10);
      expect(payload.acceptedTransactions).toBeGreaterThan(0);
      expect(payload.competition).toBeDefined();
      expect(payload.afterEconomics).toBeDefined();
    });

    test('should change workflow main wallet through API', async () => {
      const createWalletRoute = app.app._router.stack.find((layer) => layer.route?.path === '/api/wallet/create');
      const createWalletHandler = createWalletRoute.route.stack[0].handle;
      const createWalletJson = jest.fn();

      createWalletHandler({ body: {} }, { json: createWalletJson, status: jest.fn() });
      const newWalletAddress = createWalletJson.mock.calls[0][0].address;

      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/blockchain/workflow/set-main-wallet');
      const handler = routeLayer.route.stack[0].handle;
      const json = jest.fn();

      await handler({ body: { address: newWalletAddress, createNew: false, fund: false } }, { json, status: jest.fn() });

      const payload = json.mock.calls[0][0];
      expect(payload.success).toBe(true);
      expect(payload.mainWallet.address).toBe(newWalletAddress);
      expect(payload.participants.sender.address).toBe(newWalletAddress);
    });

    test('should create multi-coin wallet profile through API', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/wallets/multicoin/create');
      const handler = routeLayer.route.stack[0].handle;
      const json = jest.fn();

      handler({ body: { label: 'primary' } }, { json, status: jest.fn() });

      const payload = json.mock.calls[0][0];
      expect(payload.success).toBe(true);
      expect(payload.wallet.id).toContain('mcw_');
      expect(payload.wallet.wallets.qtc.address).toContain('qb1');
      expect(payload.wallet.wallets.eth.address).toContain('0x');
      expect(payload.wallet.wallets.btc.address).toContain('bc1q');
      expect(payload.wallet.wallets.xrp.address).toContain('r');
    });

    test('should fetch existing multi-coin wallet profile through API', () => {
      const createRoute = app.app._router.stack.find((layer) => layer.route?.path === '/api/wallets/multicoin/create');
      const createHandler = createRoute.route.stack[0].handle;
      const createJson = jest.fn();
      createHandler({ body: { label: 'lookup-target' } }, { json: createJson, status: jest.fn() });
      const walletId = createJson.mock.calls[0][0].wallet.id;

      const getRoute = app.app._router.stack.find((layer) => layer.route?.path === '/api/wallets/multicoin/:id');
      const getHandler = getRoute.route.stack[0].handle;
      const getJson = jest.fn();
      const getStatus = jest.fn(() => ({ json: jest.fn() }));

      getHandler({ params: { id: walletId } }, { json: getJson, status: getStatus });

      const payload = getJson.mock.calls[0][0];
      expect(payload.success).toBe(true);
      expect(payload.wallet.id).toBe(walletId);
      expect(payload.wallet.label).toBe('lookup-target');
    });
  });

  describe('Bitcoin Bridge', () => {
    test('should initialize bridge with genesis address', async () => {
      await app.bitcoinBridge.initializeBridge();
      
      expect(app.bitcoinBridge.genesisAddress).toBe(getGenesisBitcoinAddress());
      expect(app.bitcoinBridge.bridgeContract).toBeDefined();
    });

    test('should validate Bitcoin address format', () => {
      const isValid = app.bitcoinBridge.isValidBech32Address('bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h');
      expect(isValid).toBe(true);
    });
  });

  describe('DeFi Protocol', () => {
    test('should create liquidity pools', () => {
      const poolId = app.defiProtocol.createLiquidityPool('TOKENA', 'TOKENB', 1000, 2000, 'creator_address');
      
      expect(poolId).toBeDefined();
      expect(app.defiProtocol.liquidityPools.has(poolId)).toBe(true);
    });

    test('should perform token swaps', () => {
      const poolId = app.defiProtocol.createLiquidityPool('TOKENA', 'TOKENB', 1000, 2000, 'creator_address');
      
      const result = app.defiProtocol.swap(poolId, 'TOKENA', 100, 150, 'trader_address');
      
      expect(result.amountOut).toBeGreaterThan(0);
      expect(result.fee).toBeGreaterThan(0);
    });
  });

  describe('Consensus Mechanism', () => {
    test('should register validators', () => {
      const validator = app.consensus.registerValidator('validator_address', 'public_key', 1500);
      
      expect(validator.address).toBe('validator_address');
      expect(validator.stake).toBe(1500);
      expect(validator.isActive).toBe(true);
    });

    test('should calculate voting power correctly', () => {
      app.consensus.registerValidator('validator1', 'pubkey1', 2000);
      const votingPower = app.consensus.calculateVotingPower('validator1');
      
      expect(votingPower).toBeGreaterThan(0);
    });
  });

  describe('XRP Bridge API', () => {
    test('should expose wallet creation route', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/xrp/wallet/create');
      expect(routeLayer).toBeDefined();
      expect(routeLayer.route.stack[0].handle).toBeDefined();
    });

    test('should expose faucet route', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/xrp/faucet');
      expect(routeLayer).toBeDefined();
      expect(routeLayer.route.stack[0].handle).toBeDefined();
    });
  });

  describe('BTC & ETH Bridge API', () => {
    test('should expose BTC wallet creation route', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/btc/wallet/create');
      expect(routeLayer).toBeDefined();
      expect(routeLayer.route.stack[0].handle).toBeDefined();
    });

    test('should expose BTC faucet route', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/btc/faucet');
      expect(routeLayer).toBeDefined();
      expect(routeLayer.route.stack[0].handle).toBeDefined();
    });

    test('should expose ETH wallet creation route', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/eth/wallet/create');
      expect(routeLayer).toBeDefined();
      expect(routeLayer.route.stack[0].handle).toBeDefined();
    });

    test('should expose ETH faucet route', () => {
      const routeLayer = app.app._router.stack.find((layer) => layer.route?.path === '/api/eth/faucet');
      expect(routeLayer).toBeDefined();
      expect(routeLayer.route.stack[0].handle).toBeDefined();
    });
  });
});