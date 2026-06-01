const crypto = require('crypto');
const { EventEmitter } = require('events');
const { getGenesisBitcoinAddress } = require('../config/genesis');

/**
 * Quantum-resistant blockchain implementation with Bitcoin integration
 * Genesis block configured with provided Bitcoin address: bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h
 */

class QuantumBlock {
    constructor(index, previousHash, timestamp, data, quantumProof = null) {
        this.index = index;
        this.previousHash = previousHash;
        this.timestamp = timestamp;
        this.data = data;
        this.quantumProof = quantumProof;
        this.nonce = 0;
        this.hash = this.calculateHash();
    }

    calculateHash() {
        // Quantum-resistant hash using multiple algorithms
        const sha256Hash = crypto.createHash('sha256')
            .update(this.index + this.previousHash + this.timestamp + JSON.stringify(this.data) + this.nonce)
            .digest('hex');
        
        const sha3Hash = crypto.createHash('sha3-256')
            .update(sha256Hash)
            .digest('hex');
            
        return sha3Hash;
    }

    mineBlock(difficulty) {
        const target = Array(difficulty + 1).join("0");
        
        while (this.hash.substring(0, difficulty) !== target) {
            this.nonce++;
            this.hash = this.calculateHash();
        }
        
        console.log(`Block mined: ${this.hash}`);
    }
}

class QuantumBlockchain extends EventEmitter {
    constructor() {
        super();
        this.genesisAddress = getGenesisBitcoinAddress();
        this.chainId = 1337; // MetaMask compatible chain ID
        this.chain = [this.createGenesisBlock()];
        this.difficulty = 4;
        this.pendingTransactions = [];
        this.maxTransactionsPerBlock = 5;
        this.miningReward = 100;
        this.baseTransactionFeeRate = 0.01;
        this.defaultPriorityFeeRate = 0.002;
        this.minimumTransactionFee = 0.1;
        this.maxCongestionSurchargeRate = 0.04;
        this.congestionTarget = 10;
        
        // Performance optimizations: caching
        this.balanceCache = new Map();
        this.transactionIndex = new Map(); // address -> transaction list
        this.lastValidatedBlock = 0; // Track last validated block for incremental validation
        
        // Wallet reward distribution
        this.rewardWallets = new Set(); // Set of all wallet addresses to receive mining rewards
    }

    createGenesisBlock() {
        const genesisData = {
            message: "behold light and it is good",
            bitcoinAddress: this.genesisAddress,
            timestamp: Date.now(),
            creator: "Genesis Team",
            quantumSignature: this.generateQuantumSignature()
        };
        
        return new QuantumBlock(0, "0", "2025-10-23T00:00:00Z", genesisData);
    }

    generateQuantumSignature() {
        // Simulate quantum-resistant signature
        const randomBytes = crypto.randomBytes(64);
        return crypto.createHash('sha3-512').update(randomBytes).digest('hex');
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    addTransaction(transaction) {
        const isNormalTransfer = !!transaction.fromAddress && !!transaction.toAddress;
        const isSystemMint = transaction.fromAddress === null && !!transaction.toAddress;
        const isSystemBurn = !!transaction.fromAddress && transaction.toAddress === null;

        if (!isNormalTransfer && !isSystemMint && !isSystemBurn) {
            throw new Error('Transaction must include from and to address');
        }

        if (typeof transaction.amount !== 'number' || transaction.amount <= 0) {
            throw new Error('Transaction amount must be greater than zero');
        }

        const feeQuote = this.quoteTransactionFee(transaction);
        const normalizedTransaction = {
            ...transaction,
            fee: feeQuote.fee,
            feeRate: feeQuote.effectiveFeeRate,
            maxFeeRate: feeQuote.maxFeeRate,
            priorityFeeRate: feeQuote.priorityFeeRate,
            marketRequiredFeeRate: feeQuote.requiredFeeRate
        };

        if (!this.isTransactionValid(normalizedTransaction)) {
            throw new Error('Cannot add invalid transaction to chain');
        }

        this.pendingTransactions.push(normalizedTransaction);
    }

    getCongestionMultiplier(pendingCount = this.pendingTransactions.length) {
        if (pendingCount <= 0) {
            return 1;
        }

        const congestionRatio = Math.min(pendingCount / this.congestionTarget, 1);
        return 1 + (congestionRatio * this.maxCongestionSurchargeRate / this.baseTransactionFeeRate);
    }

    getRequiredFeeRate(pendingCount = this.pendingTransactions.length + 1) {
        return this.baseTransactionFeeRate * this.getCongestionMultiplier(pendingCount);
    }

    quoteTransactionFee(transaction, pendingCount = this.pendingTransactions.length + 1) {
        if (transaction.fromAddress === null) {
            return {
                fee: 0,
                effectiveFeeRate: 0,
                maxFeeRate: 0,
                priorityFeeRate: 0,
                requiredFeeRate: 0
            };
        }

        if (
            typeof transaction.fee === 'number' &&
            transaction.fee >= 0 &&
            typeof transaction.feeRate === 'number' &&
            transaction.feeRate >= 0
        ) {
            return {
                fee: transaction.fee,
                effectiveFeeRate: transaction.feeRate,
                maxFeeRate: transaction.maxFeeRate ?? transaction.feeRate,
                priorityFeeRate: transaction.priorityFeeRate ?? 0,
                requiredFeeRate: transaction.marketRequiredFeeRate ?? this.getRequiredFeeRate(pendingCount)
            };
        }

        const feeMarket = transaction.data?.feeMarket || {};
        const requiredFeeRate = this.getRequiredFeeRate(pendingCount);
        const priorityFeeRate = typeof feeMarket.priorityFeeRate === 'number'
            ? Math.max(feeMarket.priorityFeeRate, 0)
            : this.defaultPriorityFeeRate;
        const maxFeeRate = typeof feeMarket.maxFeeRate === 'number'
            ? Math.max(feeMarket.maxFeeRate, 0)
            : requiredFeeRate + priorityFeeRate;
        const effectiveFeeRate = Math.min(maxFeeRate, requiredFeeRate + priorityFeeRate);

        if (effectiveFeeRate < requiredFeeRate) {
            throw new Error('Transaction fee bid below current market rate');
        }

        return {
            fee: Math.max(transaction.amount * effectiveFeeRate, this.minimumTransactionFee),
            effectiveFeeRate,
            maxFeeRate,
            priorityFeeRate,
            requiredFeeRate
        };
    }

    calculateTransactionFee(transaction) {
        return this.quoteTransactionFee(transaction).fee;
    }

    selectTransactionsForBlock(transactions = this.pendingTransactions) {
        return [...transactions]
            .sort((left, right) => {
                if ((right.feeRate || 0) !== (left.feeRate || 0)) {
                    return (right.feeRate || 0) - (left.feeRate || 0);
                }

                if ((right.priorityFeeRate || 0) !== (left.priorityFeeRate || 0)) {
                    return (right.priorityFeeRate || 0) - (left.priorityFeeRate || 0);
                }

                return (left.timestamp || 0) - (right.timestamp || 0);
            })
            .slice(0, this.maxTransactionsPerBlock);
    }

    calculatePendingMiningRevenue(transactions = this.selectTransactionsForBlock()) {
        const feeRevenue = transactions.reduce((total, transaction) => {
            return total + this.calculateTransactionFee(transaction);
        }, 0);

        return {
            reward: this.miningReward,
            fees: feeRevenue,
            total: this.miningReward + feeRevenue,
            congestionMultiplier: this.getCongestionMultiplier(),
            pendingTransactions: this.pendingTransactions.length,
            includedTransactions: transactions.length,
            deferredTransactions: Math.max(this.pendingTransactions.length - transactions.length, 0),
            requiredFeeRate: this.getRequiredFeeRate()
        };
    }

    getMiningEconomics() {
        const selectedTransactions = this.selectTransactionsForBlock();

        return {
            miningReward: this.miningReward,
            blockCapacity: this.maxTransactionsPerBlock,
            baseTransactionFeeRate: this.baseTransactionFeeRate,
            defaultPriorityFeeRate: this.defaultPriorityFeeRate,
            minimumTransactionFee: this.minimumTransactionFee,
            congestionTarget: this.congestionTarget,
            maxCongestionSurchargeRate: this.maxCongestionSurchargeRate,
            congestionMultiplier: this.getCongestionMultiplier(),
            requiredFeeRate: this.getRequiredFeeRate(),
            selectedTransactionCount: selectedTransactions.length,
            deferredTransactionCount: Math.max(this.pendingTransactions.length - selectedTransactions.length, 0),
            pendingRevenue: this.calculatePendingMiningRevenue(selectedTransactions)
        };
    }

    simulateMinerCompetition(minerProfiles, transactions = this.selectTransactionsForBlock()) {
        if (!Array.isArray(minerProfiles) || minerProfiles.length === 0) {
            return {
                projectedRevenue: this.calculatePendingMiningRevenue(transactions),
                winner: null,
                candidates: []
            };
        }

        const projectedRevenue = this.calculatePendingMiningRevenue(transactions);
        const totalHashPower = minerProfiles.reduce((sum, profile) => {
            return sum + Math.max(profile.hashPower || 0, 0);
        }, 0);

        const candidates = minerProfiles.map((profile) => {
            const hashPower = Math.max(profile.hashPower || 0, 0);
            const efficiency = profile.efficiency || 1;
            const operatingCost = profile.operatingCost || 0;
            const winProbability = totalHashPower > 0 ? hashPower / totalHashPower : 0;
            const expectedGrossRevenue = projectedRevenue.total * winProbability * efficiency;
            const expectedNetProfit = expectedGrossRevenue - operatingCost;

            return {
                ...profile,
                winProbability,
                expectedGrossRevenue,
                expectedNetProfit
            };
        }).sort((left, right) => right.expectedNetProfit - left.expectedNetProfit);

        return {
            projectedRevenue,
            winner: candidates[0] || null,
            candidates
        };
    }

    getBalance(address) {
        // Check cache first
        if (this.balanceCache.has(address)) {
            return this.balanceCache.get(address);
        }

        let balance = 0;

        for (const block of this.chain) {
            for (const trans of block.data.transactions || []) {
                if (trans.fromAddress === address) {
                    balance -= trans.amount + (trans.fee || 0);
                }

                if (trans.toAddress === address) {
                    balance += trans.amount;
                }
            }
        }

        // Cache the result
        this.balanceCache.set(address, balance);
        return balance;
    }

    /**
     * Register a wallet to receive mining rewards on every block
     * @param {string} address - The wallet address to register
     */
    registerRewardWallet(address) {
        if (address) {
            this.rewardWallets.add(address);
            console.log(`💰 Wallet registered for mining rewards: ${address}`);
        }
    }

    /**
     * Register multiple wallets to receive mining rewards
     * @param {string[]} addresses - Array of wallet addresses
     */
    registerRewardWallets(addresses) {
        if (Array.isArray(addresses)) {
            addresses.forEach(addr => this.registerRewardWallet(addr));
        }
    }

    /**
     * Unregister a wallet from receiving mining rewards
     * @param {string} address - The wallet address to unregister
     */
    unregisterRewardWallet(address) {
        this.rewardWallets.delete(address);
        console.log(`❌ Wallet unregistered from mining rewards: ${address}`);
    }

    /**
     * Get all registered reward wallets
     */
    getRewardWallets() {
        return Array.from(this.rewardWallets);
    }

    async minePendingTransactions(miningRewardAddress, bitcoinBridge = null) {
        const selectedTransactions = this.selectTransactionsForBlock();
        const deferredTransactions = this.pendingTransactions.filter((transaction) => {
            return !selectedTransactions.includes(transaction);
        });
        const miningRevenue = this.calculatePendingMiningRevenue(selectedTransactions);
        
        // Distribute rewards to all registered wallets or to the single miningRewardAddress
        const blockTransactions = [...selectedTransactions];
        const rewardWalletsToUse = this.rewardWallets.size > 0 ? this.getRewardWallets() : [miningRewardAddress];
        
        // Create reward transaction for each wallet
        if (rewardWalletsToUse.length > 0) {
            const rewardPerWallet = miningRevenue.total / rewardWalletsToUse.length;
            
            for (const walletAddress of rewardWalletsToUse) {
                const rewardTransaction = {
                    fromAddress: null,
                    toAddress: walletAddress,
                    amount: rewardPerWallet,
                    fee: 0,
                    feeRate: 0,
                    rewardBreakdown: {
                        ...miningRevenue,
                        total: rewardPerWallet,
                        totalWallets: rewardWalletsToUse.length
                    },
                    timestamp: Date.now()
                };
                blockTransactions.push(rewardTransaction);
            }
            
            console.log(`✨ Distributing block rewards to ${rewardWalletsToUse.length} wallets (${rewardPerWallet.toFixed(4)} each)`);
        } else {
            // Fallback: single reward transaction
            const rewardTransaction = {
                fromAddress: null,
                toAddress: miningRewardAddress,
                amount: miningRevenue.total,
                fee: 0,
                feeRate: 0,
                rewardBreakdown: miningRevenue,
                timestamp: Date.now()
            };
            blockTransactions.push(rewardTransaction);
        }

        const block = new QuantumBlock(
            this.getLatestBlock().index + 1,
            this.getLatestBlock().hash,
            Date.now(),
            {
                transactions: blockTransactions,
                quantumProof: this.generateQuantumSignature()
            }
        );

        block.mineBlock(this.difficulty);
        
        console.log('Block successfully mined!');
        this.chain.push(block);
        
        // Invalidate cache and update index for affected addresses
        this.invalidateBalanceCache(blockTransactions);
        this.updateTransactionIndex(blockTransactions, block);
        
        this.pendingTransactions = deferredTransactions;
        this.emit('blockMined', block);
        
        // Auto-swap mining rewards to BTC if enabled
        if (bitcoinBridge && process.env.AUTO_SWAP_MINING_REWARDS_TO_BTC === 'true') {
            const btcRecipient = process.env.MINING_REWARD_BTC_RECIPIENT || miningRewardAddress;
            try {
                console.log(`⛏️  Block mined: ${block.hash}`);
                const swapResult = await bitcoinBridge.swapMiningRewardToBTC(
                    miningRewardAddress, 
                    miningRevenue.total, 
                    btcRecipient
                );
                console.log(`💰 Mining reward auto-swapped:`, swapResult);
            } catch (error) {
                console.warn('⚠️  Mining reward auto-swap failed:', error.message);
                // Don't throw - block is already mined successfully
            }
        }
        
        return block;
    }
    
    invalidateBalanceCache(transactions) {
        for (const trans of transactions) {
            if (trans.fromAddress) this.balanceCache.delete(trans.fromAddress);
            if (trans.toAddress) this.balanceCache.delete(trans.toAddress);
        }
    }
    
    updateTransactionIndex(transactions, block) {
        for (const trans of transactions) {
            // Index by fromAddress
            if (trans.fromAddress) {
                if (!this.transactionIndex.has(trans.fromAddress)) {
                    this.transactionIndex.set(trans.fromAddress, []);
                }
                this.transactionIndex.get(trans.fromAddress).push({
                    ...trans,
                    blockIndex: block.index,
                    blockHash: block.hash
                });
            }
            
            // Index by toAddress
            if (trans.toAddress) {
                if (!this.transactionIndex.has(trans.toAddress)) {
                    this.transactionIndex.set(trans.toAddress, []);
                }
                this.transactionIndex.get(trans.toAddress).push({
                    ...trans,
                    blockIndex: block.index,
                    blockHash: block.hash
                });
            }
        }
    }

    isTransactionValid(transaction) {
        if (transaction.fromAddress === null) return true;

        if (transaction.type === 'bitcoin_bridge_burn' || transaction.type === 'bitcoin_bridge_mint' || transaction.type === 'stablecoin_burn') {
            return true;
        }

        if (typeof transaction.amount !== 'number' || transaction.amount <= 0) {
            return false;
        }

        if (typeof transaction.fee !== 'number' || transaction.fee < 0) {
            return false;
        }

        if (typeof transaction.feeRate !== 'number' || transaction.feeRate < 0) {
            return false;
        }

        if (!transaction.signature || transaction.signature.length === 0) {
            throw new Error('No signature in this transaction');
        }

        // Here you would verify the quantum-resistant signature
        return true;
    }

    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];

            if (!this.isTransactionValid(currentBlock)) {
                return false;
            }

            if (currentBlock.hash !== currentBlock.calculateHash()) {
                return false;
            }

            if (currentBlock.previousHash !== previousBlock.hash) {
                return false;
            }
        }

        return true;
    }

    getTransactionHistory(address) {
        // Use index for fast lookup if available
        if (this.transactionIndex.has(address)) {
            return this.transactionIndex.get(address);
        }

        // Fallback to full scan if not in index (e.g., genesis block)
        const transactions = [];

        for (const block of this.chain) {
            for (const trans of block.data.transactions || []) {
                if (trans.fromAddress === address || trans.toAddress === address) {
                    transactions.push({
                        ...trans,
                        blockIndex: block.index,
                        blockHash: block.hash
                    });
                }
            }
        }

        // Cache for next time
        if (transactions.length > 0) {
            this.transactionIndex.set(address, transactions);
        }

        return transactions;
    }
}

module.exports = { QuantumBlock, QuantumBlockchain };