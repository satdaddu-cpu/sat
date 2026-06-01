const bitcoin = require('bitcoinjs-lib');
const axios = require('axios');

class BitcoinNetworkBridge {
    constructor(config = {}) {
        this.networkName = config.network || process.env.BITCOIN_NETWORK || 'testnet';
        this.network = this.networkName === 'regtest'
            ? bitcoin.networks.regtest
            : this.networkName === 'testnet'
                ? bitcoin.networks.testnet
                : bitcoin.networks.bitcoin;

        this.rpcUrl = config.rpcUrl || process.env.BITCOIN_RPC_URL || 'http://127.0.0.1:8332';
        this.rpcUser = config.rpcUser || process.env.BITCOIN_RPC_USER || '';
        this.rpcPassword = config.rpcPassword || process.env.BITCOIN_RPC_PASSWORD || '';
        this.useRealBitcoinNode = process.env.BITCOIN_USE_REAL_NODE === 'true' && this.rpcUser && this.rpcPassword;
    }

    generateWallet() {
        const keyPair = bitcoin.ECPair.makeRandom({ network: this.network });
        const { address } = bitcoin.payments.p2wpkh({ pubkey: keyPair.publicKey, network: this.network });

        return {
            address,
            privateKeyWIF: keyPair.toWIF(),
            network: this.networkName
        };
    }

    async callBitcoinRpc(method, params = []) {
        if (!this.useRealBitcoinNode) {
            throw new Error('Bitcoin RPC mode is disabled. Set BITCOIN_USE_REAL_NODE=true and RPC credentials.');
        }

        const response = await axios.post(
            this.rpcUrl,
            {
                jsonrpc: '1.0',
                id: 'quantum-bitcoin-bridge',
                method,
                params
            },
            {
                auth: {
                    username: this.rpcUser,
                    password: this.rpcPassword
                },
                timeout: 15000
            }
        );

        if (response.data.error) {
            throw new Error(`Bitcoin RPC error (${method}): ${response.data.error.message}`);
        }

        return response.data.result;
    }

    async requestTestnetFunds(address) {
        if (!address) {
            throw new Error('Missing Bitcoin address for faucet request');
        }

        if (!this.useRealBitcoinNode) {
            return {
                success: true,
                simulated: true,
                address,
                amount: 1,
                message: 'Simulated regtest/testnet faucet funding'
            };
        }

        if (this.networkName === 'regtest') {
            const blockHashes = await this.callBitcoinRpc('generatetoaddress', [1, address]);
            return { success: true, funded: true, network: 'regtest', blockHashes };
        }

        const txId = await this.callBitcoinRpc('sendtoaddress', [address, 1]);
        return { success: true, funded: true, network: this.networkName, txId };
    }

    async sendBTC(address, amount) {
        if (!address || !amount) {
            throw new Error('Bitcoin send requires an address and amount');
        }

        if (!this.useRealBitcoinNode) {
            return {
                simulated: true,
                txId: `simulated-tx-${Date.now()}`,
                address,
                amount
            };
        }

        const txId = await this.callBitcoinRpc('sendtoaddress', [address, amount]);
        return txId;
    }
}

module.exports = { BitcoinNetworkBridge };