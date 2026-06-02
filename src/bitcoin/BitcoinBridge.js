const bitcoin = require('bitcoinjs-lib');
const crypto = require('crypto');
const axios = require('axios');
const { getGenesisBitcoinAddress } = require('../config/genesis');

/**
 * Bitcoin integration for Quantum Blockchain Genesis
 * Integrates with the provided Bitcoin address: bc1qkm8plv5449r3t53dge6x6rmutk3wtkjlwczx8h
 */

class BitcoinQuantumBridge {
    constructor(quantumBlockchain) {
        this.quantumBlockchain = quantumBlockchain;
        this.genesisAddress = getGenesisBitcoinAddress();
        this.bitcoinNetwork = process.env.BITCOIN_NETWORK || 'mainnet';
        // Set network for bitcoinjs-lib based on BITCOIN_NETWORK
        if (this.bitcoinNetwork === 'regtest') {
            this.network = bitcoin.networks.regtest;
        } else if (this.bitcoinNetwork === 'testnet') {
            this.network = bitcoin.networks.testnet;
        } else {
            this.network = bitcoin.networks.bitcoin;
        }
        this.bitcoinRpcUrl = process.env.BITCOIN_RPC_URL || 'http://127.0.0.1:8332';
        this.bitcoinRpcUser = process.env.BITCOIN_RPC_USER || '';
        this.bitcoinRpcPassword = process.env.BITCOIN_RPC_PASSWORD || '';
        this.minimumConfirmations = parseInt(process.env.BITCOIN_MIN_CONFIRMATIONS || '3', 10);
        this.allowSimulationFallback = process.env.BITCOIN_ALLOW_SIMULATION_FALLBACK === 'true';
        this.disableSimulation = process.env.BITCOIN_DISABLE_SIMULATION === 'true';
        this.useRealBitcoinNode =
            process.env.BITCOIN_USE_REAL_NODE === 'true' &&
            this.bitcoinRpcUser.length > 0 &&
            this.bitcoinRpcPassword.length > 0;
        this.bridgeContract = null;
        this.lockedFunds = new Map();
        this.pendingTransfers = new Map();
        this.bridgeFee = 0.001; // 0.1% bridge fee
        
        // Performance optimization: index transfers by address
        this.transfersByAddress = new Map();
        this.processedBitcoinDeposits = new Set();
    }

    // Initialize the bridge with the genesis Bitcoin address
    async initializeBridge() {
        console.log(`Initializing BitcoinQuantum bridge with Genesis address: ${this.genesisAddress} - BitcoinBridge.js:23`);
        const mode = this.useRealBitcoinNode ? 'real-node-rpc' : this.disableSimulation ? 'disabled' : 'simulation';
        console.log(`Bitcoin mode: ${mode} (${this.bitcoinNetwork}) - BitcoinBridge.js:24`);
        
        // Verify the Bitcoin address format only in real node mode
        if (this.useRealBitcoinNode) {
            if (!this.isValidBech32Address(this.genesisAddress)) {
                console.warn(`Bridge Bitcoin address failed strict bech32 validation: ${this.genesisAddress}`);
                console.warn('Continuing startup. Set BRIDGE_BITCOIN_ADDRESS to a valid node-compatible address.');
            }
        } else {
            if (this.disableSimulation) {
                throw new Error('Simulation mode is disabled. Configure real Bitcoin RPC credentials to initialize bridge.');
            }
            console.log('Skipping Bitcoin address format validation in simulation mode');
        }

        // Create bridge smart contract on quantum blockchain
        this.bridgeContract = {
            address: this.generateQuantumAddress(),
            bitcoinAddress: this.genesisAddress,
            totalLocked: 0,
            totalMinted: 0,
            transactions: [],
            quantumProof: this.generateQuantumProof()
        };

        console.log(`Bridge contract deployed at: ${this.bridgeContract.address} - BitcoinBridge.js:40`);
        return this.bridgeContract;
    }

    isValidBech32Address(address) {
        try {
            bitcoin.address.fromBech32(address);
            return (address.startsWith('bc1') || address.startsWith('tb1') || address.startsWith('bcrt1')) && address.length >= 42;
        } catch (error) {
            return false;
        }
    }

    async callBitcoinRpc(method, params = []) {
        if (!this.useRealBitcoinNode) {
            throw new Error('Bitcoin RPC mode is disabled. Set BITCOIN_USE_REAL_NODE=true and RPC credentials.');
        }

        const response = await axios.post(
            this.bitcoinRpcUrl,
            {
                jsonrpc: '1.0',
                id: 'quantum-bridge',
                method,
                params
            },
            {
                auth: {
                    username: this.bitcoinRpcUser,
                    password: this.bitcoinRpcPassword
                },
                timeout: 15000
            }
        );

        if (response.data.error) {
            throw new Error(`Bitcoin RPC error (${method}): ${response.data.error.message}`);
        }

        return response.data.result;
    }

    generateQuantumAddress() {
        const hash = crypto.createHash('sha256')
            .update('bridge_' + this.genesisAddress + Date.now())
            .digest('hex');
        return 'qb1' + hash.substring(0, 39);
    }

    generateQuantumProof() {
        return crypto.createHash('sha3-512')
            .update(this.genesisAddress + Date.now())
            .digest('hex');
    }

    // Lock Bitcoin and mint quantum tokens (Bitcoin -> Quantum)
    async lockBitcoinAndMint(bitcoinTxHash, amount, quantumRecipient) {
        try {
            // Validate inputs
            if (!bitcoinTxHash || typeof bitcoinTxHash !== 'string') {
                throw new Error('bitcoinTxHash must be a non-empty string');
            }
            if (!amount || typeof amount !== 'number' || amount <= 0) {
                throw new Error('amount must be a positive number');
            }
            if (!quantumRecipient || typeof quantumRecipient !== 'string') {
                throw new Error('quantumRecipient must be a non-empty string');
            }
            
            console.log(`Processing Bitcoin lock transaction: ${bitcoinTxHash} - BitcoinBridge.js:69`);
            
            const verification = await this.verifyBitcoinDeposit(bitcoinTxHash, amount);
            if (!verification.isValid) {
                throw new Error('Invalid Bitcoin transaction');
            }

            const outpointKeys = verification.matchedOutputs.map((output) => `${bitcoinTxHash}:${output.vout}`);
            const alreadyProcessed = outpointKeys.some((key) => this.processedBitcoinDeposits.has(key));
            if (alreadyProcessed) {
                throw new Error('Bitcoin deposit already processed');
            }
            outpointKeys.forEach((key) => this.processedBitcoinDeposits.add(key));

            // Calculate mint amount (minus bridge fee)
            const mintAmount = amount * (1 - this.bridgeFee);
            const transferId = crypto.randomUUID();

            // Lock the funds
            const lockData = {
                bitcoinTxHash,
                amount,
                mintAmount,
                quantumRecipient,
                confirmations: verification.confirmations,
                matchedOutputs: verification.matchedOutputs,
                verifiedLockAmount: verification.totalMatchedAmount,
                timestamp: Date.now(),
                status: 'locked'
            };
            this.lockedFunds.set(transferId, lockData);
            
            // Index by address for fast lookup
            this.indexTransferByAddress(quantumRecipient, {
                transferId,
                type: 'bitcoin_to_quantum',
                amount,
                mintAmount,
                timestamp: lockData.timestamp,
                status: lockData.status
            });

            // Mint quantum tokens
            const mintTransaction = {
                fromAddress: null, // minting
                toAddress: quantumRecipient,
                amount: mintAmount,
                type: 'bitcoin_bridge_mint',
                bitcoinTxHash,
                transferId,
                timestamp: Date.now()
            };

            // Add to quantum blockchain
            this.quantumBlockchain.addTransaction(mintTransaction);
            
            // Update bridge contract
            this.bridgeContract.totalLocked += amount;
            this.bridgeContract.totalMinted += mintAmount;
            this.bridgeContract.transactions.push({
                type: 'lock_and_mint',
                bitcoinTxHash,
                quantumRecipient,
                amount,
                mintAmount,
                transferId,
                timestamp: Date.now()
            });

            console.log(`Minted ${mintAmount} quantum tokens for ${quantumRecipient} - BitcoinBridge.js:118`);
            return { transferId, mintAmount, fee: amount * this.bridgeFee };

        } catch (error) {
            console.error('Error in lockBitcoinAndMint: - BitcoinBridge.js:122', error);
            throw error;
        }
    }

    // Auto-swap mining rewards to BTC
    async swapMiningRewardToBTC(minerAddress, amount, bitcoinRecipient) {
        try {
            console.log(`🔄 Auto-swapping mining reward: ${amount} tokens → BTC for ${bitcoinRecipient}`);
            
            // Verify miner has sufficient balance
            const balance = this.quantumBlockchain.getBalance(minerAddress);
            if (balance < amount) {
                throw new Error(`Insufficient balance. Expected: ${amount}, Got: ${balance}`);
            }

            // Calculate swap amount (minus bridge fee)
            const swapAmount = amount * (1 - this.bridgeFee);
            const transferId = crypto.randomUUID();

            // Create burn transaction
            const burnTransaction = {
                fromAddress: minerAddress,
                toAddress: null,
                amount: amount,
                type: 'mining_reward_swap',
                bitcoinRecipient,
                transferId,
                timestamp: Date.now()
            };

            // Add to quantum blockchain
            this.quantumBlockchain.addTransaction(burnTransaction);

            // Create Bitcoin transfer
            const transferData = {
                quantumSender: minerAddress,
                bitcoinRecipient,
                amount,
                swapAmount,
                timestamp: Date.now(),
                status: 'completed'
            };
            this.pendingTransfers.set(transferId, transferData);
            
            // Index by address
            this.indexTransferByAddress(minerAddress, {
                transferId,
                type: 'mining_reward_swap',
                amount,
                swapAmount,
                timestamp: transferData.timestamp,
                status: 'completed'
            });

            // Create Bitcoin transaction
            const bitcoinTxHash = await this.createBitcoinTransaction(bitcoinRecipient, swapAmount);

            // Update bridge contract
            this.bridgeContract.totalMinted -= amount;
            this.bridgeContract.transactions.push({
                type: 'mining_reward_swap',
                minerAddress,
                bitcoinRecipient,
                quantumAmount: amount,
                bitcoinAmount: swapAmount,
                bitcoinTxHash,
                transferId,
                timestamp: Date.now()
            });

            console.log(`✅ Mining reward swapped: ${swapAmount} BTC sent to ${bitcoinRecipient}`);
            return { 
                transferId, 
                quantumBurned: amount,
                bitcoinSent: swapAmount, 
                bitcoinTxHash, 
                fee: amount * this.bridgeFee 
            };

        } catch (error) {
            console.error('❌ Error in swapMiningRewardToBTC:', error.message);
            throw error;
        }
    }

    // Burn quantum tokens and unlock Bitcoin (Quantum -> Bitcoin)
    async burnQuantumAndUnlock(quantumSender, amount, bitcoinRecipient) {
        try {
            // Validate inputs
            if (!quantumSender || typeof quantumSender !== 'string') {
                throw new Error('quantumSender must be a non-empty string');
            }
            if (!amount || typeof amount !== 'number' || amount <= 0) {
                throw new Error('amount must be a positive number');
            }
            if (!bitcoinRecipient || typeof bitcoinRecipient !== 'string') {
                throw new Error('bitcoinRecipient must be a non-empty string');
            }
            
            console.log(`Processing quantum burn for ${amount} tokens - BitcoinBridge.js:130`);

            // Verify quantum wallet has sufficient balance
            const balance = this.quantumBlockchain.getBalance(quantumSender);
            if (balance < amount) {
                throw new Error('Insufficient quantum token balance');
            }

            // Calculate unlock amount (minus bridge fee)
            const unlockAmount = amount * (1 - this.bridgeFee);
            const transferId = crypto.randomUUID();

            // Create burn transaction
            const burnTransaction = {
                fromAddress: quantumSender,
                toAddress: null, // burning
                amount: amount,
                type: 'bitcoin_bridge_burn',
                bitcoinRecipient,
                transferId,
                timestamp: Date.now()
            };

            // Add to quantum blockchain
            this.quantumBlockchain.addTransaction(burnTransaction);

            // Create pending Bitcoin transfer
            const transferData = {
                quantumSender,
                bitcoinRecipient,
                amount,
                unlockAmount,
                timestamp: Date.now(),
                status: 'pending'
            };
            this.pendingTransfers.set(transferId, transferData);
            
            // Index by address for fast lookup
            this.indexTransferByAddress(quantumSender, {
                transferId,
                type: 'quantum_to_bitcoin',
                amount,
                unlockAmount,
                timestamp: transferData.timestamp,
                status: transferData.status
            });

            // In production, this would trigger a Bitcoin transaction
            const bitcoinTxHash = await this.createBitcoinTransaction(bitcoinRecipient, unlockAmount);

            // Update bridge contract
            this.bridgeContract.totalMinted -= amount;
            this.bridgeContract.totalLocked -= unlockAmount;
            this.bridgeContract.transactions.push({
                type: 'burn_and_unlock',
                quantumSender,
                bitcoinRecipient,
                amount,
                unlockAmount,
                bitcoinTxHash,
                transferId,
                timestamp: Date.now()
            });

            console.log(`Unlocked ${unlockAmount} Bitcoin to ${bitcoinRecipient} - BitcoinBridge.js:183`);
            return { transferId, unlockAmount, bitcoinTxHash, fee: amount * this.bridgeFee };

        } catch (error) {
            console.error('Error in burnQuantumAndUnlock: - BitcoinBridge.js:187', error);
            throw error;
        }
    }

    async verifyBitcoinDeposit(txHash, expectedAmount) {
        // Validate inputs
        if (!txHash || typeof txHash !== 'string' || txHash.length === 0) {
            throw new Error('Transaction hash must be a non-empty string');
        }
        if (!expectedAmount || typeof expectedAmount !== 'number' || expectedAmount <= 0) {
            throw new Error('Expected amount must be a positive number');
        }
        
        if (this.disableSimulation && !this.useRealBitcoinNode) {
            throw new Error('Simulation mode is disabled. Cannot verify Bitcoin deposits without a real node.');
        }

        if (this.useRealBitcoinNode) {
            try {
                const tx = await this.callBitcoinRpc('getrawtransaction', [txHash, true]);
                const confirmations = tx.confirmations || 0;
                const matchedOutputs = (tx.vout || [])
                    .filter((output) => {
                        const primaryAddress = output.scriptPubKey?.address;
                        const addresses = output.scriptPubKey?.addresses || [];
                        return primaryAddress === this.genesisAddress || addresses.includes(this.genesisAddress);
                    })
                    .map((output) => ({
                        vout: output.n,
                        value: output.value || 0
                    }));
                const totalMatchedAmount = matchedOutputs.reduce((sum, output) => sum + output.value, 0);
                const isValid =
                    confirmations >= this.minimumConfirmations &&
                    matchedOutputs.length > 0 &&
                    totalMatchedAmount >= expectedAmount;

                return {
                    isValid,
                    confirmations,
                    matchedOutputs,
                    totalMatchedAmount
                };
            } catch (error) {
                if (!this.allowSimulationFallback) {
                    throw error;
                }
                console.error('RPC verification failed, reverting to local simulation check - BitcoinBridge.js:212', error.message);
            }
        }

        const isValid = txHash.length === 64 && expectedAmount > 0;
        return {
            isValid,
            confirmations: 0,
            matchedOutputs: isValid ? [{ vout: 0, value: expectedAmount }] : [],
            totalMatchedAmount: isValid ? expectedAmount : 0
        };
    }

    async verifyBitcoinTransaction(txHash, expectedAmount) {
        console.log(`Verifying Bitcoin transaction ${txHash} for amount ${expectedAmount} - BitcoinBridge.js:195`);

        const verification = await this.verifyBitcoinDeposit(txHash, expectedAmount);
        const isValid = verification.isValid;
        
        if (isValid) {
            console.log('Bitcoin transaction verified successfully - BitcoinBridge.js:204');
        } else {
            console.log('Bitcoin transaction verification failed - BitcoinBridge.js:206');
        }
        
        return isValid;
    }

    async createBitcoinTransaction(recipient, amount) {
        console.log(`Creating Bitcoin transaction to ${recipient} for ${amount} BTC - BitcoinBridge.js:215`);

        if (this.disableSimulation && !this.useRealBitcoinNode) {
            throw new Error('Simulation mode is disabled. Configure real Bitcoin RPC credentials for transaction creation.');
        }

        if (this.useRealBitcoinNode) {
            const txId = await this.callBitcoinRpc('sendtoaddress', [recipient, amount]);
            console.log(`Bitcoin transaction broadcast via RPC: ${txId} - BitcoinBridge.js:219`);
            return txId;
        }
        
        // Simulate transaction creation
        const simulatedTxHash = crypto.createHash('sha256')
            .update(recipient + amount + Date.now())
            .digest('hex');
        
        console.log(`Bitcoin transaction created: ${simulatedTxHash} - BitcoinBridge.js:222`);
        return simulatedTxHash;
    }

    // Query Bitcoin address balance and transactions
    async getBitcoinAddressInfo(address = this.genesisAddress) {
        try {
            console.log(`Querying Bitcoin address: ${address} - BitcoinBridge.js:230`);

            if (this.useRealBitcoinNode) {
                const info = await this.callBitcoinRpc('getaddressinfo', [address]);
                const received = await this.callBitcoinRpc('getreceivedbyaddress', [address, this.minimumConfirmations]);
                const transactions = await this.callBitcoinRpc('listreceivedbyaddress', [this.minimumConfirmations, true, true]);

                const match = (transactions || []).find((entry) => entry.address === address);

                return {
                    address,
                    balance: received,
                    totalReceived: received,
                    totalSent: null,
                    txCount: match ? (match.txids || []).length : 0,
                    transactions: match ? (match.txids || []).map((txid) => ({ txid })) : [],
                    network: this.bitcoinNetwork,
                    isMine: info.ismine,
                    solvable: info.solvable
                };
            }
            
            // Simulate API response
            const addressInfo = {
                address: address,
                balance: 0.5, // BTC
                totalReceived: 1.2,
                totalSent: 0.7,
                txCount: 15,
                transactions: [
                    {
                        txid: 'example_tx_hash_1',
                        amount: 0.1,
                        confirmations: 6,
                        timestamp: Date.now() - 86400000
                    }
                ]
            };

            return addressInfo;
        } catch (error) {
            console.error('Error querying Bitcoin address: - BitcoinBridge.js:251', error);
            throw error;
        }
    }

    // Get bridge statistics
    getBridgeStats() {
        return {
            genesisAddress: this.genesisAddress,
            bridgeContract: this.bridgeContract?.address,
            totalLocked: this.bridgeContract?.totalLocked || 0,
            totalMinted: this.bridgeContract?.totalMinted || 0,
            totalTransactions: this.bridgeContract?.transactions?.length || 0,
            bridgeFee: this.bridgeFee,
            activeLocks: this.lockedFunds.size,
            pendingTransfers: this.pendingTransfers.size,
            processedDeposits: this.processedBitcoinDeposits.size,
            bitcoinNetwork: this.bitcoinNetwork,
            realNodeMode: this.useRealBitcoinNode,
            rpcUrl: this.bitcoinRpcUrl
        };
    }

    // Helper method to index transfers by address
    indexTransferByAddress(address, transferData) {
        if (!this.transfersByAddress.has(address)) {
            this.transfersByAddress.set(address, []);
        }
        this.transfersByAddress.get(address).push(transferData);
    }
    
    // Get transfer history for an address
    getTransferHistory(address) {
        // Use index for O(1) lookup instead of O(n) search
        if (this.transfersByAddress.has(address)) {
            return this.transfersByAddress.get(address).sort((a, b) => b.timestamp - a.timestamp);
        }
        
        return [];
    }

    // Emergency functions
    pauseBridge() {
        this.bridgeContract.paused = true;
        console.log('Bridge has been paused - BitcoinBridge.js:308');
    }

    unpauseBridge() {
        this.bridgeContract.paused = false;
        console.log('Bridge has been unpaused - BitcoinBridge.js:313');
    }

    isBridgePaused() {
        return this.bridgeContract?.paused || false;
    }
}

module.exports = { BitcoinQuantumBridge };