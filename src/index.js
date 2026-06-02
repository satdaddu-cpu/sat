require('dotenv').config();
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const path = require('path');
const { QuantumBlockchain } = require('./blockchain/QuantumBlockchain');
const { QuantumTransaction, QuantumWallet } = require('./wallet/QuantumWallet');
const { MultiCoinWalletService } = require('./wallet/MultiCoinWalletService');
const { QuantumDeFiProtocol } = require('./defi/QuantumDeFi');
const { BitcoinQuantumBridge } = require('./bitcoin/BitcoinBridge');
const { QuantumConsensus } = require('./consensus/QuantumConsensus');
const { XRPBridge } = require('./xrp/XRPBridge');
const { ETHBridge } = require('./eth/ETHBridge');
const { registerBTCRoutes } = require('./bitcoin/bitcoin-routes');
const { registerXRPRoutes } = require('./xrp/xrp-routes');
const { registerETHRoutes } = require('./eth/eth-routes');
const { StablecoinBridge } = require('./defi/StablecoinBridge');
const { EmailOrderService } = require('./integrations/EmailOrderService');

/**
 * Quantum Blockchain Genesis - Main Application
 * Genesis Bitcoin Address: bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h
 */

class QuantumGenesisApp {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 3000;
        
        // Initialize blockchain components
        this.blockchain = new QuantumBlockchain();
        this.consensus = new QuantumConsensus(this.blockchain);
        this.defiProtocol = new QuantumDeFiProtocol(this.blockchain);
        this.bitcoinBridge = new BitcoinQuantumBridge(this.blockchain);
        this.xrpBridge = new XRPBridge();
        this.ethBridge = new ETHBridge();
        this.stablecoinBridge = new StablecoinBridge(this.blockchain);
        
        // Initialize wallets storage
        this.wallets = new Map();
        this.multiCoinWalletService = new MultiCoinWalletService();
        this.workflowWallets = null;
        this.emailOrderService = new EmailOrderService({
            executor: async (command) => {
                if (!command || command.type !== 'send_qtc') {
                    throw new Error('Unsupported email order command');
                }

                if (!command.toAddress || !command.amount || command.amount <= 0) {
                    throw new Error('Invalid send command. Expected positive amount and destination address.');
                }

                let fromAddress = command.fromAddress;
                if (!fromAddress) {
                    const firstWalletAddress = this.wallets.keys().next().value;
                    if (!firstWalletAddress) {
                        throw new Error('No source wallet available. Create a wallet or include FROM <address> in email command.');
                    }
                    fromAddress = firstWalletAddress;
                }

                const wallet = this.wallets.get(fromAddress);
                if (!wallet) {
                    throw new Error('Source wallet not found for email order command.');
                }

                const transaction = wallet.createTransaction(command.toAddress, command.amount);
                this.blockchain.addTransaction(transaction);

                return {
                    success: true,
                    fromAddress,
                    toAddress: command.toAddress,
                    amount: command.amount,
                    transactionHash: transaction.txHash,
                    message: 'Email order accepted and transaction added to pending pool.'
                };
            }
        });
        
        this.setupMiddleware();
        this.setupRoutes();
        this.initializeSystem();
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.static(path.join(__dirname, '../standalone')));
        this.app.use(express.static(path.join(__dirname, '../public')));
    }

    validateRequestBody(body, requiredFields = []) {
        const missing = requiredFields.filter(field => body[field] === undefined || body[field] === null || body[field] === '');
        return missing;
    }

    setupRoutes() {
        // Blockchain routes
        this.app.get('/api/blockchain/info', (req, res) => {
            // Only validate chain if explicitly requested to avoid performance hit
            const shouldValidate = req.query.validate === 'true';
            res.json({
                chainLength: this.blockchain.chain.length,
                difficulty: this.blockchain.difficulty,
                genesisAddress: this.blockchain.genesisAddress,
                pendingTransactions: this.blockchain.pendingTransactions.length,
                miningEconomics: this.blockchain.getMiningEconomics(),
                isValid: shouldValidate ? this.blockchain.isChainValid() : undefined
            });
        });

        this.app.get('/api/blockchain/blocks', (req, res) => {
            res.json(this.blockchain.chain);
        });

        this.app.get('/api/blockchain/block/:index', (req, res) => {
            const index = parseInt(req.params.index);
            const block = this.blockchain.chain[index];
            
            if (block) {
                res.json(block);
            } else {
                res.status(404).json({ error: 'Block not found' });
            }
        });

        // Wallet routes
        this.app.post('/api/wallet/create', (req, res) => {
            try {
                const wallet = new QuantumWallet();
                this.wallets.set(wallet.address, wallet);
                
                res.json({
                    address: wallet.address,
                    publicKey: wallet.publicKey,
                    balance: wallet.getBalance(this.blockchain)
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/wallet/import', (req, res) => {
            try {
                const { seedPhrase, privateKey, exposeSensitive = false } = req.body || {};

                if (!seedPhrase && !privateKey) {
                    return res.status(400).json({
                        error: 'Missing credentials',
                        help: 'Provide either seedPhrase or privateKey.'
                    });
                }

                if (seedPhrase && privateKey) {
                    return res.status(400).json({
                        error: 'Ambiguous credentials',
                        help: 'Provide only one of seedPhrase or privateKey.'
                    });
                }

                const wallet = seedPhrase
                    ? QuantumWallet.fromSeedPhrase(seedPhrase.trim())
                    : new QuantumWallet(privateKey.trim(), null);

                const alreadyExists = this.wallets.has(wallet.address);
                this.wallets.set(wallet.address, wallet);

                const response = {
                    success: true,
                    imported: true,
                    alreadyExists,
                    wallet: {
                        address: wallet.address,
                        publicKey: wallet.publicKey,
                        balance: wallet.getBalance(this.blockchain)
                    }
                };

                if (exposeSensitive === true) {
                    response.wallet.seedPhrase = wallet.getSeedPhrase();
                    response.wallet.privateKey = wallet.privateKey;
                }

                res.json(response);
            } catch (error) {
                res.status(400).json({ error: error.message });
            }
        });

        this.app.post('/api/wallets/multicoin/create', (req, res) => {
            try {
                const { label = null } = req.body || {};
                const { profile, quantumWallet } = this.multiCoinWalletService.createWalletProfile({ label });

                // Register QTC wallet in the existing wallet map for normal transaction flow.
                this.wallets.set(quantumWallet.address, quantumWallet);

                res.json({
                    success: true,
                    wallet: this.multiCoinWalletService.getPublicProfile(profile.id)
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/wallets/multicoin/:id', (req, res) => {
            try {
                const wallet = this.multiCoinWalletService.getPublicProfile(req.params.id);
                if (!wallet) {
                    return res.status(404).json({ error: 'Multi-coin wallet not found' });
                }

                res.json({ success: true, wallet });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/wallet/:address/balance', (req, res) => {
            try {
                const balance = this.blockchain.getBalance(req.params.address);
                res.json({ address: req.params.address, balance });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/wallet/:address/transactions', (req, res) => {
            try {
                const transactions = this.blockchain.getTransactionHistory(req.params.address);
                res.json(transactions);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // Transaction routes
        this.app.post('/api/transaction/create', (req, res) => {
            try {
                const { fromAddress, toAddress, amount, feeMarket } = req.body;
                const missingFields = this.validateRequestBody(req.body, ['fromAddress', 'toAddress', 'amount']);

                if (missingFields.length) {
                    return res.status(400).json({
                        error: 'Missing required fields',
                        missingFields,
                        help: 'Include fromAddress, toAddress, and amount in the request body.'
                    });
                }

                const wallet = this.wallets.get(fromAddress);
                if (!wallet) {
                    return res.status(400).json({
                        error: 'Wallet not found',
                        help: 'Create a wallet first with POST /api/wallet/create and use the returned address as fromAddress.'
                    });
                }

                const transaction = wallet.createTransaction(
                    toAddress,
                    amount,
                    feeMarket ? { feeMarket } : {}
                );
                this.blockchain.addTransaction(transaction);
                
                res.json({
                    success: true,
                    transactionHash: transaction.txHash,
                    message: 'Transaction added to pending pool',
                    miningEconomics: this.blockchain.getMiningEconomics()
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/blockchain/mine', async (req, res) => {
            try {
                const { minerAddress } = req.body;
                
                await this.blockchain.minePendingTransactions(minerAddress, this.bitcoinBridge);
                
                res.json({
                    success: true,
                    message: 'Block mined successfully',
                    blockCount: this.blockchain.chain.length
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/blockchain/workflow/bootstrap', async (req, res) => {
            try {
                const { mainWalletAddress } = req.body || {};
                const wallets = this.bootstrapWorkflowWallets();
                if (mainWalletAddress) {
                    await this.setWorkflowMainWallet({ address: mainWalletAddress, fund: false });
                }
                const participants = this.getWorkflowParticipants();
                res.json({
                    success: true,
                    participants,
                    balances: {
                        sender: this.blockchain.getBalance(wallets.sender.address),
                        recipient: this.blockchain.getBalance(wallets.recipient.address),
                        miner: this.blockchain.getBalance(wallets.miner.address)
                    },
                    miningEconomics: this.blockchain.getMiningEconomics(),
                    message: 'Workflow wallets are funded and ready'
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/blockchain/workflow/set-main-wallet', async (req, res) => {
            try {
                const {
                    address = null,
                    createNew = false,
                    fund = true
                } = req.body || {};

                const mainWallet = await this.setWorkflowMainWallet({
                    address,
                    createNew,
                    fund
                });

                res.json({
                    success: true,
                    mainWallet,
                    participants: this.getWorkflowParticipants(),
                    miningEconomics: this.blockchain.getMiningEconomics(),
                    message: createNew
                        ? 'Created and selected a new main wallet'
                        : 'Main wallet updated successfully'
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/blockchain/simulate-burst', async (req, res) => {
            try {
                const {
                    transactionCount = 20,
                    amount = 10,
                    autoMine = true
                } = req.body || {};

                const wallets = this.bootstrapWorkflowWallets();
                const participants = this.getWorkflowParticipants();
                const beforeEconomics = this.blockchain.getMiningEconomics();
                const acceptedTransactions = [];
                const rejectedTransactions = [];

                for (let index = 0; index < transactionCount; index++) {
                    try {
                        const transaction = wallets.sender.createTransaction(
                            wallets.recipient.address,
                            amount,
                            {
                                feeMarket: {
                                    maxFeeRate: 1 + (index * 0.01),
                                    priorityFeeRate: 0.02 + (index * 0.001)
                                }
                            }
                        );

                        this.blockchain.addTransaction(transaction);
                        acceptedTransactions.push({
                            txHash: transaction.txHash,
                            amount,
                            maxFeeRate: 1 + (index * 0.01),
                            priorityFeeRate: 0.02 + (index * 0.001)
                        });
                    } catch (error) {
                        rejectedTransactions.push({
                            index,
                            reason: error.message
                        });
                    }
                }

                const competition = this.blockchain.simulateMinerCompetition([
                    { address: wallets.miner.address, hashPower: 8, efficiency: 1, operatingCost: 8 },
                    { address: 'qb1competitorA', hashPower: 5, efficiency: 0.98, operatingCost: 6 },
                    { address: 'qb1competitorB', hashPower: 3, efficiency: 0.95, operatingCost: 4 }
                ]);

                let minedBlock = null;
                if (autoMine) {
                    await this.blockchain.minePendingTransactions(wallets.miner.address, this.bitcoinBridge);
                    const latest = this.blockchain.getLatestBlock();
                    minedBlock = {
                        index: latest.index,
                        hash: latest.hash,
                        transactions: latest.data.transactions.length
                    };
                }

                res.json({
                    success: true,
                    participants,
                    requestedTransactions: transactionCount,
                    acceptedTransactions: acceptedTransactions.length,
                    rejectedTransactions,
                    beforeEconomics,
                    afterEconomics: this.blockchain.getMiningEconomics(),
                    competition,
                    minedBlock,
                    balances: {
                        sender: this.blockchain.getBalance(wallets.sender.address),
                        recipient: this.blockchain.getBalance(wallets.recipient.address),
                        miner: this.blockchain.getBalance(wallets.miner.address)
                    }
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // DeFi routes
        this.app.post('/api/defi/pool/create', (req, res) => {
            try {
                const { tokenA, tokenB, amountA, amountB, creator } = req.body;
                
                const poolId = this.defiProtocol.createLiquidityPool(
                    tokenA, tokenB, amountA, amountB, creator
                );
                
                res.json({ success: true, poolId });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/defi/swap', (req, res) => {
            try {
                const { poolId, tokenIn, amountIn, minAmountOut, trader } = req.body;
                
                const result = this.defiProtocol.swap(
                    poolId, tokenIn, amountIn, minAmountOut, trader
                );
                
                res.json({ success: true, ...result });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/eth/swap-qtc-usdt', (req, res) => {
            try {
                const { trader, qtcAmount, minAmountOut = 0 } = req.body;
                const poolEntry = Array.from(this.defiProtocol.liquidityPools.values()).find(pool =>
                    (pool.tokenA === 'QTC' && pool.tokenB === 'USDT') ||
                    (pool.tokenA === 'USDT' && pool.tokenB === 'QTC')
                );

                if (!poolEntry) {
                    throw new Error('QTC/USDT liquidity pool not found');
                }

                const result = this.defiProtocol.swap(
                    poolEntry.id,
                    'QTC',
                    qtcAmount,
                    minAmountOut,
                    trader
                );

                res.json({ success: true, poolId: poolEntry.id, ...result });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/defi/pools', (req, res) => {
            const pools = Array.from(this.defiProtocol.liquidityPools.entries()).map(([id, pool]) => ({
                id,
                ...pool
            }));
            
            res.json(pools);
        });

        // Bitcoin bridge routes
        this.app.post('/api/bridge/lock-bitcoin', (req, res) => {
            try {
                const { bitcoinTxHash, amount, quantumRecipient } = req.body;
                
                // Validate required parameters
                if (!bitcoinTxHash || typeof bitcoinTxHash !== 'string') {
                    return res.status(400).json({ error: 'bitcoinTxHash is required and must be a string' });
                }
                if (!amount || typeof amount !== 'number') {
                    return res.status(400).json({ error: 'amount is required and must be a number' });
                }
                if (!quantumRecipient || typeof quantumRecipient !== 'string') {
                    return res.status(400).json({ error: 'quantumRecipient is required and must be a string' });
                }
                
                this.bitcoinBridge.lockBitcoinAndMint(bitcoinTxHash, amount, quantumRecipient)
                    .then(result => res.json({ success: true, ...result }))
                    .catch(error => res.status(500).json({ error: error.message }));
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/bridge/burn-quantum', (req, res) => {
            try {
                const { quantumSender, amount, bitcoinRecipient } = req.body;
                
                // Validate required parameters
                if (!quantumSender || typeof quantumSender !== 'string') {
                    return res.status(400).json({ error: 'quantumSender is required and must be a string' });
                }
                if (!amount || typeof amount !== 'number') {
                    return res.status(400).json({ error: 'amount is required and must be a number' });
                }
                if (!bitcoinRecipient || typeof bitcoinRecipient !== 'string') {
                    return res.status(400).json({ error: 'bitcoinRecipient is required and must be a string' });
                }
                
                this.bitcoinBridge.burnQuantumAndUnlock(quantumSender, amount, bitcoinRecipient)
                    .then(result => res.json({ success: true, ...result }))
                    .catch(error => res.status(500).json({ error: error.message }));
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/bridge/convert-qtc-btc', (req, res) => {
            try {
                const { quantumSender, amount, bitcoinRecipient } = req.body;
                
                this.bitcoinBridge.burnQuantumAndUnlock(quantumSender, amount, bitcoinRecipient)
                    .then(result => res.json({ success: true, ...result }))
                    .catch(error => res.status(500).json({ error: error.message }));
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/bridge/swap-orth-btc', async (req, res) => {
            try {
                const { fromAddress, amount, bitcoinRecipient } = req.body;
                if (!amount || !bitcoinRecipient) {
                    throw new Error('Missing ORTH amount or Bitcoin recipient');
                }

                // Demo conversion rate: 1 ORTH = 0.0004 BTC
                const conversionRate = 0.0004;
                const feeRate = 0.001; // 0.1%
                const grossBtc = amount * conversionRate;
                const fee = grossBtc * feeRate;
                const btcAmount = parseFloat((grossBtc - fee).toFixed(8));

                const txId = await this.bitcoinBridge.createBitcoinTransaction(bitcoinRecipient, btcAmount);

                res.json({
                    success: true,
                    fromAddress: fromAddress || 'unknown',
                    token: 'ORTH',
                    amount,
                    bitcoinRecipient,
                    conversionRate,
                    fee,
                    btcAmount,
                    txId
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/bridge/burn-quantum-uswd', async (req, res) => {
            try {
                const { quantumSender, amountOut, stablecoinRecipient } = req.body;
                const result = await this.stablecoinBridge.burnQuantumToMintStablecoin(
                    quantumSender,
                    stablecoinRecipient,
                    amountOut,
                    'USWD'
                );
                res.json({ success: true, ...result });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/bridge/uswd/balance/:address', (req, res) => {
            try {
                const balance = this.stablecoinBridge.getStablecoinBalance(req.params.address, 'USWD');
                res.json({ address: req.params.address, balance, token: 'USWD' });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/bridge/stats', (req, res) => {
            res.json({
                bitcoin: this.bitcoinBridge.getBridgeStats(),
                stablecoin: {
                    totalStablecoinMinted: this.stablecoinBridge.totalStablecoinMinted
                }
            });
        });

        // Consensus routes
        this.app.get('/api/consensus/stats', (req, res) => {
            res.json(this.consensus.getConsensusStats());
        });

        this.app.get('/api/consensus/validators', (req, res) => {
            const validators = Array.from(this.consensus.validators.values());
            res.json(validators);
        });

        this.app.post('/api/consensus/register-validator', (req, res) => {
            try {
                const { address, publicKey, initialStake } = req.body;
                
                const validator = this.consensus.registerValidator(address, publicKey, initialStake);
                res.json({ success: true, validator });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // Register BTC bridge API routes
        registerBTCRoutes(this.app, this.bitcoinBridge);

        // Register XRP bridge API routes
        registerXRPRoutes(this.app, this.xrpBridge);

        // Register ETH bridge API routes
        registerETHRoutes(this.app, this.ethBridge);

        // Health check
        this.app.get('/api/health', (req, res) => {
            const bridgeStats = this.bitcoinBridge.getBridgeStats();
            const chainValid = this.blockchain.isChainValid();

            res.json({
                status: chainValid ? 'healthy' : 'degraded',
                timestamp: new Date().toISOString(),
                chainValid,
                latestBlock: this.blockchain.chain[this.blockchain.chain.length - 1]?.hash,
                blockchain: {
                    blocks: this.blockchain.chain.length,
                    pending: this.blockchain.pendingTransactions.length
                },
                consensus: {
                    epoch: this.consensus.currentEpoch,
                    validators: this.consensus.validators.size
                },
                bridge: {
                    bitcoin: {
                        totalLocked: bridgeStats.totalLocked,
                        totalMinted: bridgeStats.totalMinted
                    },
                    stablecoin: {
                        totalStablecoinMinted: this.stablecoinBridge.totalStablecoinMinted
                    }
                }
            });
        });

        this.app.get('/api/diagnostics', (req, res) => {
            const bridgeStats = this.bitcoinBridge.getBridgeStats();
            const chainValid = this.blockchain.isChainValid();

            res.json({
                status: chainValid ? 'ok' : 'warning',
                timestamp: new Date().toISOString(),
                network: {
                    rpcUrl: process.env.RPC_URL || `http://localhost:${this.port}`,
                    chainId: 1337,
                    symbol: 'QTC',
                    suggestedAction: 'Verify network settings if the status is warning.'
                },
                summary: {
                    blockCount: this.blockchain.chain.length,
                    pendingTransactions: this.blockchain.pendingTransactions.length,
                    walletCount: this.wallets.size,
                    validatorCount: this.consensus.validators.size
                },
                validation: {
                    chainValid,
                    latestBlockHash: this.blockchain.chain[this.blockchain.chain.length - 1]?.hash,
                    latestBlockTimestamp: this.blockchain.chain[this.blockchain.chain.length - 1]?.timestamp
                },
                bridge: {
                    bitcoin: bridgeStats,
                    stablecoin: {
                        totalStablecoinMinted: this.stablecoinBridge.totalStablecoinMinted
                    }
                },
                suggestions: [
                    {
                        id: 'wallet-create',
                        message: 'If transactions fail with Wallet not found, create a wallet first at POST /api/wallet/create.'
                    },
                    {
                        id: 'network-settings',
                        message: 'Confirm RPC URL and chain ID match the Quantum Genesis settings.'
                    }
                ]
            });
        });

        this.app.get('/api/orders/email/status', (req, res) => {
            res.json(this.emailOrderService.getStatus());
        });

        this.app.get('/api/orders/email', (req, res) => {
            const limit = Number(req.query.limit || 50);
            res.json({
                success: true,
                orders: this.emailOrderService.getOrders(limit)
            });
        });

        this.app.post('/api/orders/email/poll', async (req, res) => {
            try {
                const result = await this.emailOrderService.pollOnce();
                res.json({ success: true, ...result });
            } catch (error) {
                res.status(400).json({ error: error.message });
            }
        });

        this.app.post('/api/orders/email/process/:id', async (req, res) => {
            try {
                const result = await this.emailOrderService.processOrder(req.params.id);
                res.json({ success: true, ...result });
            } catch (error) {
                res.status(400).json({ error: error.message });
            }
        });

        // Serve frontend
        this.app.get('*', (req, res) => {
            const standaloneIndex = path.join(__dirname, '../standalone/index.html');
            const publicIndex = path.join(__dirname, '../public/index.html');

            if (fs.existsSync(standaloneIndex)) {
                res.sendFile(standaloneIndex);
            } else if (fs.existsSync(publicIndex)) {
                res.sendFile(publicIndex);
            } else {
                res.status(404).send('Frontend not found');
            }
        });
    }

    async initializeSystem() {
        try {
            console.log('🚀 Initializing Quantum Blockchain Genesis...');
            
            // Initialize Bitcoin bridge
            await this.bitcoinBridge.initializeBridge();
            
            // Set up event listeners
            this.setupEventListeners();

            const startedEmailPolling = this.emailOrderService.startAutoPolling();
            
            console.log('✅ System initialized successfully');
            console.log(`📍 Genesis Bitcoin Address: ${this.blockchain.genesisAddress}`);
            console.log(`🔗 Bridge Contract: ${this.bitcoinBridge.bridgeContract?.address}`);
            if (startedEmailPolling) {
                console.log('📧 Email order auto-polling enabled');
            } else {
                console.log('📧 Email order auto-polling disabled or not configured');
            }
            
        } catch (error) {
            console.error('❌ System initialization failed:', error);
        }
    }

    setupEventListeners() {
        // Blockchain events
        this.blockchain.on('blockMined', (block) => {
            console.log(`⛏️  Block mined: ${block.hash}`);
        });

        // Consensus events
        this.consensus.on('epochTransition', (data) => {
            console.log(`🔄 Epoch transition: ${data.previousEpoch} -> ${data.currentEpoch}`);
        });

        this.consensus.on('validatorRegistered', (validator) => {
            console.log(`👥 New validator registered: ${validator.address}`);
        });

        // Bridge events would go here
        // DeFi events would go here
    }

    start() {
        this.app.listen(this.port, () => {
            console.log(`🌐 Quantum Blockchain Genesis running on port ${this.port}`);
            console.log(`📱 Web interface: http://localhost:${this.port}`);
            console.log(`🔌 API endpoint: http://localhost:${this.port}/api`);
            console.log(`\n🎯 Genesis Address: ${this.blockchain.genesisAddress}`);
            console.log('💡 "behold light and it is good"');
        });
    }

    // Utility methods
    createGenesisWallet() {
        const wallet = new QuantumWallet();
        this.wallets.set(wallet.address, wallet);
        return wallet;
    }

    bootstrapWorkflowWallets() {
        if (!this.workflowWallets || typeof this.workflowWallets.sender?.createTransaction !== 'function') {
            const sender = this.createGenesisWallet();
            const recipient = this.createGenesisWallet();
            const miner = this.createGenesisWallet();

            this.workflowWallets = {
                sender,
                recipient,
                miner
            };

            // Note: minePendingTransactions is now async, called without await in sync context
            this.blockchain.minePendingTransactions(sender.address, this.bitcoinBridge).catch(e => console.warn('Mining failed:', e));
            this.blockchain.minePendingTransactions(sender.address, this.bitcoinBridge).catch(e => console.warn('Mining failed:', e));
        }

        return this.workflowWallets;
    }

    getWorkflowParticipants() {
        const wallets = this.bootstrapWorkflowWallets();

        return {
            sender: {
                address: wallets.sender.address,
                publicKey: wallets.sender.publicKey
            },
            recipient: {
                address: wallets.recipient.address,
                publicKey: wallets.recipient.publicKey
            },
            miner: {
                address: wallets.miner.address,
                publicKey: wallets.miner.publicKey
            }
        };
    }

    async setWorkflowMainWallet({ address = null, createNew = false, fund = true } = {}) {
        const wallets = this.bootstrapWorkflowWallets();
        let mainWallet = null;

        if (createNew || !address) {
            mainWallet = this.createGenesisWallet();
            if (fund) {
                await this.blockchain.minePendingTransactions(mainWallet.address, this.bitcoinBridge);
            }
        } else {
            mainWallet = this.wallets.get(address);
            if (!mainWallet) {
                throw new Error('Main wallet address not found');
            }
        }

        wallets.sender = mainWallet;

        return {
            address: mainWallet.address,
            publicKey: mainWallet.publicKey,
            balance: this.blockchain.getBalance(mainWallet.address)
        };
    }

    async performDemoOperations() {
        console.log('\n🎪 Running demo operations...');
        
        try {
            // Create demo wallets
            const wallet1 = this.createGenesisWallet();
            const wallet2 = this.createGenesisWallet();
            
            console.log(`👤 Demo wallet 1: ${wallet1.address}`);
            console.log(`👤 Demo wallet 2: ${wallet2.address}`);
            
            // Mine some blocks to give wallets funds
            await this.blockchain.minePendingTransactions(wallet1.address, this.bitcoinBridge);
            await this.blockchain.minePendingTransactions(wallet2.address, this.bitcoinBridge);
            
            console.log(`💰 Wallet 1 balance: ${this.blockchain.getBalance(wallet1.address)}`);
            console.log(`💰 Wallet 2 balance: ${this.blockchain.getBalance(wallet2.address)}`);
            
            // Create a transaction
            const transaction = wallet1.createTransaction(wallet2.address, 50);
            this.blockchain.addTransaction(transaction);
            
            // Mine the transaction
            await this.blockchain.minePendingTransactions(wallet1.address, this.bitcoinBridge);
            
            console.log(`✅ Transaction completed`);
            console.log(`💰 Wallet 1 balance: ${this.blockchain.getBalance(wallet1.address)}`);
            console.log(`💰 Wallet 2 balance: ${this.blockchain.getBalance(wallet2.address)}`);
            
        } catch (error) {
            console.error('❌ Demo operations failed:', error);
        }
    }
}

// Start the application
if (require.main === module) {
    const app = new QuantumGenesisApp();
    app.start();
    
    // Run demo operations after startup
    setTimeout(() => {
        app.performDemoOperations();
    }, 2000);
}

module.exports = QuantumGenesisApp;