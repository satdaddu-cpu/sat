#!/usr/bin/env node

/**
 * Quantum Blockchain Genesis - MetaMask RPC Server
 * JSON-RPC 2.0 Compatible Endpoint for Web3 Integration
 * Connect MetaMask to: http://localhost:8545
 */

const express = require('express');
const cors = require('cors');
const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');
const crypto = require('crypto');

class QuantumRPCServer {
    constructor(port = 8545) {
        this.app = express();
        this.port = parseInt(process.env.RPC_PORT, 10) || port;
        this.blockchain = new QuantumBlockchain();
        this.accounts = new Map(); // Maps Ethereum addresses to Quantum wallets
        this.setupRoutes();
        this.initializeDefaultAccounts();
    }

    initializeDefaultAccounts() {
        // Create a few default accounts for testing
        for (let i = 0; i < 3; i++) {
            const wallet = new QuantumWallet();
            const ethAddress = wallet.getAllAddresses().ethereum;
            this.accounts.set(ethAddress.toLowerCase(), wallet);
        }
        console.log(`✅ Initialized ${this.accounts.size} default accounts`);
    }

    setupRoutes() {
        this.app.use(cors());
        this.app.use(express.json({ limit: '50mb' }));

        // Homepage for new users
        this.app.get('/', (req, res) => {
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Quantum Blockchain Genesis 🚀</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 40px; background: #0f172a; color: #e2e8f0; }
                        .container { max-width: 600px; margin: 0 auto; }
                        h1 { color: #60a5fa; }
                        .link-box { background: #1e293b; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #60a5fa; }
                        a { color: #60a5fa; text-decoration: none; font-weight: bold; }
                        a:hover { text-decoration: underline; }
                        .info { background: #0f172a; padding: 10px; margin: 10px 0; border-radius: 3px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h1>⚛️ Quantum Blockchain Genesis</h1>
                        <p>Welcome! Here are quick shortcuts to get started:</p>
                        
                        <div class="link-box">
                            <h3>💼 View Wallets</h3>
                            <a href="/wallets">http://localhost:${this.port}/wallets</a>
                            <p class="info">See all wallet addresses and balances</p>
                        </div>
                        
                        <div class="link-box">
                            <h3>🏥 Health Check</h3>
                            <a href="/health">http://localhost:${this.port}/health</a>
                            <p class="info">Network status and chain information</p>
                        </div>
                        
                        <div class="link-box">
                            <h3>🔧 JSON-RPC Endpoint</h3>
                            <p class="info">POST http://localhost:${this.port}</p>
                            <p>For MetaMask and Web3 integration</p>
                        </div>
                        
                        <h3>📡 MetaMask Setup:</h3>
                        <div class="info">
                            <strong>Network Name:</strong> Quantum Genesis<br>
                            <strong>RPC URL:</strong> http://localhost:${this.port}<br>
                            <strong>Chain ID:</strong> ${this.blockchain.chainId}<br>
                            <strong>Currency:</strong> QTC
                        </div>
                        
                        <hr style="border-color: #334155; margin: 30px 0;">
                        <p style="font-size: 12px; color: #64748b;">v1.0 | Quantum-resistant blockchain with Bitcoin bridge integration</p>
                    </div>
                </body>
                </html>
            `);
        });

        // RPC endpoint
        this.app.post('/', (req, res) => {
            const { jsonrpc, method, params, id } = req.body;

            if (jsonrpc !== '2.0') {
                return res.json({ jsonrpc: '2.0', error: { code: -32600, message: 'Invalid JSON-RPC' }, id });
            }

            try {
                const result = this.handleRPC(method, params || []);
                res.json({ jsonrpc: '2.0', result, id });
            } catch (error) {
                res.json({ jsonrpc: '2.0', error: { code: -32603, message: error.message }, id });
            }
        });

        // Health check
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'ok',
                chainId: '0x' + this.blockchain.chainId.toString(16),
                version: 'Quantum Blockchain Genesis v1.0',
                chainName: 'Quantum Network'
            });
        });

        // Wallet info endpoint
        this.app.get('/wallets', (req, res) => {
            const wallets = Array.from(this.accounts.values()).map(w => {
                const addrs = w.getAllAddresses();
                return {
                    ethereum: addrs.ethereum,
                    quantum: addrs.quantum,
                    balance: this.blockchain.getBalance(addrs.quantum)
                };
            });
            res.json(wallets);
        });
    }

    handleRPC(method, params) {
        // Network info
        if (method === 'net_version') {
            return this.blockchain.chainId.toString();
        }

        if (method === 'net_listening') {
            return true;
        }

        if (method === 'net_peerCount') {
            return '0x0';
        }

        // Chain info
        if (method === 'eth_chainId') {
            return '0x' + this.blockchain.chainId.toString(16);
        }

        if (method === 'eth_networkId') {
            return this.blockchain.chainId.toString();
        }

        if (method === 'eth_blockNumber') {
            return '0x' + (this.blockchain.chain.length - 1).toString(16);
        }

        // Account operations
        if (method === 'eth_accounts') {
            return Array.from(this.accounts.keys());
        }

        if (method === 'eth_coinbase') {
            return Array.from(this.accounts.keys())[0] || '0x0000000000000000000000000000000000000000';
        }

        // Balance queries
        if (method === 'eth_getBalance') {
            const address = params[0];
            const wallet = this.accounts.get(address.toLowerCase());
            const accountAddress = wallet ? wallet.address : address;
            const balance = this.blockchain.getBalance(accountAddress);
            const wei = BigInt(balance) * BigInt(10 ** 18);
            return '0x' + wei.toString(16);
        }

        // Transaction nonce
        if (method === 'eth_getTransactionCount') {
            const address = params[0];
            const wallet = this.accounts.get(address.toLowerCase());
            if (!wallet) return '0x0';
            const txCount = wallet.transactions.length;
            return '0x' + txCount.toString(16);
        }

        // Send transaction (simplified)
        if (method === 'eth_sendTransaction') {
            const tx = params[0];
            const fromAddr = tx.from.toLowerCase();
            const wallet = this.accounts.get(fromAddr);
            if (!wallet) {
                throw new Error('Account not found');
            }

            const value = parseInt(tx.value || '0x0', 16);
            const qtcAmount = value / (10 ** 18);

            let toAddr = tx.to;
            const destinationWallet = this.accounts.get(toAddr.toLowerCase());
            if (destinationWallet) {
                toAddr = destinationWallet.address;
            }

            const transaction = wallet.createTransaction(toAddr, qtcAmount);
            this.blockchain.addTransaction(transaction);
            return transaction.txHash;
        }

        // Transaction lookup
        if (method === 'eth_getTransactionByHash') {
            const txHash = params[0];
            const result = this.findTransactionAndBlock(txHash);
            if (!result) return null;

            return {
                hash: result.tx.txHash,
                from: this.getEthereumAddressForQuantumAddress(result.tx.fromAddress),
                to: this.getEthereumAddressForQuantumAddress(result.tx.toAddress) || result.tx.toAddress,
                value: '0x' + BigInt(result.tx.amount * 10 ** 18).toString(16),
                blockNumber: '0x' + result.block.index.toString(16),
                blockHash: result.block.hash,
                transactionIndex: '0x' + result.index.toString(16),
                gasPrice: '0x1',
                gas: '0x21000',
                nonce: '0x0'
            };
        }

        // Transaction receipt
        if (method === 'eth_getTransactionReceipt') {
            const txHash = params[0];
            const result = this.findTransactionAndBlock(txHash);
            if (!result) return null;

            return {
                transactionHash: result.tx.txHash,
                transactionIndex: '0x' + result.index.toString(16),
                blockHash: result.block.hash,
                blockNumber: '0x' + result.block.index.toString(16),
                from: this.getEthereumAddressForQuantumAddress(result.tx.fromAddress),
                to: this.getEthereumAddressForQuantumAddress(result.tx.toAddress) || result.tx.toAddress,
                cumulativeGasUsed: '0x21000',
                gasUsed: '0x21000',
                contractAddress: null,
                logs: [],
                logsBloom: '0x' + '0'.repeat(512),
                status: '0x1'
            };
        }

        // Get block by number
        if (method === 'eth_getBlockByNumber') {
            const blockNum = this.parseBlockTag(params[0]);
            const fullTx = params[1] || false;
            if (blockNum < 0 || blockNum >= this.blockchain.chain.length) {
                return null;
            }
            const block = this.blockchain.chain[blockNum];
            const transactions = block.data.transactions || [];
            return {
                number: '0x' + blockNum.toString(16),
                hash: block.hash,
                parentHash: blockNum > 0 ? this.blockchain.chain[blockNum - 1].hash : '0x0',
                timestamp: '0x' + block.timestamp.toString(16),
                transactions: fullTx ? transactions : transactions.map(t => t.txHash),
                miner: this.blockchain.genesisAddress,
                gasUsed: '0x0',
                gasLimit: '0x' + (30000000).toString(16),
                difficulty: '0x4'
            };
        }

        // Get block by hash
        if (method === 'eth_getBlockByHash') {
            const blockHash = params[0];
            const fullTx = params[1] || false;
            const block = this.blockchain.chain.find((blk) => blk.hash === blockHash);
            if (!block) return null;
            const blockNum = block.index;
            const transactions = block.data.transactions || [];
            return {
                number: '0x' + blockNum.toString(16),
                hash: block.hash,
                parentHash: blockNum > 0 ? this.blockchain.chain[blockNum - 1].hash : '0x0',
                timestamp: '0x' + block.timestamp.toString(16),
                transactions: fullTx ? transactions : transactions.map(t => t.txHash),
                miner: this.blockchain.genesisAddress,
                gasUsed: '0x0',
                gasLimit: '0x' + (30000000).toString(16),
                difficulty: '0x4'
            };
        }

        // Gas operations
        if (method === 'eth_gasPrice') {
            return '0x1'; // 1 wei
        }

        if (method === 'eth_estimateGas') {
            return '0x' + (21000).toString(16); // Standard tx gas
        }

        if (method === 'eth_call') {
            return '0x';
        }

        // Version
        if (method === 'web3_clientVersion') {
            return 'Quantum-Blockchain-Genesis/1.0.0';
        }

        if (method === 'web3_sha3') {
            const input = params[0];
            const hash = crypto.createHash('sha256').update(input).digest('hex');
            return '0x' + hash;
        }

        // Unsupported methods
        throw new Error(`Method ${method} not supported`);
    }

    getEthereumAddressForQuantumAddress(quantumAddress) {
        for (const [ethAddr, wallet] of this.accounts) {
            if (wallet.address === quantumAddress) {
                return ethAddr;
            }
        }
        return '0x0000000000000000000000000000000000000000';
    }

    parseBlockTag(blockTag) {
        if (blockTag === undefined || blockTag === null || blockTag === 'latest' || blockTag === 'pending') {
            return this.blockchain.chain.length - 1;
        }
        if (blockTag === 'earliest') {
            return 0;
        }
        if (typeof blockTag === 'string' && blockTag.startsWith('0x')) {
            return parseInt(blockTag, 16);
        }
        return parseInt(blockTag, 10);
    }

    findTransactionAndBlock(txHash) {
        for (const block of this.blockchain.chain) {
            const transactions = block.data.transactions || [];
            for (let index = 0; index < transactions.length; index++) {
                const tx = transactions[index];
                if (tx.txHash === txHash) {
                    return { tx, block, index };
                }
            }
        }
        return null;
    }

    start() {
        this.app.listen(this.port, () => {
            console.log('\n🌐 Quantum Blockchain RPC Server Running\n');
            console.log('=' .repeat(70));
            console.log('\n📡 RPC Endpoint: http://localhost:' + this.port);
            console.log('🦊 Add to MetaMask:\n');
            console.log('   Network Name: Quantum Genesis');
            console.log('   RPC URL: http://localhost:' + this.port);
            console.log('   Chain ID: ' + this.blockchain.chainId);
            console.log('   Currency Symbol: QTC');
            console.log('   Block Explorer: (Optional)\n');
            console.log('=' .repeat(70));
            console.log('\n📝 Available Test Accounts:\n');
            
            let accountNum = 1;
            for (const [ethAddr, wallet] of this.accounts) {
                const balance = this.blockchain.getBalance(wallet.address);
                console.log(`   Account ${accountNum}:`);
                console.log(`   Address: ${ethAddr}`);
                console.log(`   Quantum: ${wallet.address}`);
                console.log(`   Balance: ${balance} QTC`);
                console.log();
                accountNum++;
            }
            
            console.log('💡 API Endpoints:');
            console.log('   • POST http://localhost:' + this.port + ' (JSON-RPC)');
            console.log('   • GET  http://localhost:' + this.port + '/health (Status)');
            console.log('   • GET  http://localhost:' + this.port + '/wallets (All wallets)\n');
        });
    }
}

// Start the RPC server
if (require.main === module) {
    const rpcServer = new QuantumRPCServer(8545);
    rpcServer.start();
}

module.exports = QuantumRPCServer;
