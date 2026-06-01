const Web3Import = require('web3');
const Web3 = Web3Import.default || Web3Import;
const axios = require('axios');

class ETHNetworkBridge {
    constructor(config = {}) {
        this.providerUrl = config.providerUrl || process.env.WEB3_PROVIDER_URL || 'http://127.0.0.1:8545';
        this.web3 = new Web3(this.providerUrl);
        this.faucetUrl = config.faucetUrl || process.env.ETH_TESTNET_FAUCET_URL || null;
        this.network = process.env.ETH_NETWORK || 'goerli';
    }

    generateWallet() {
        const account = this.web3.eth.accounts.create();
        return {
            address: account.address,
            privateKey: account.privateKey,
            network: this.network
        };
    }

    async getBalance(address) {
        if (!address) {
            throw new Error('Missing Ethereum address');
        }

        const balanceWei = await this.web3.eth.getBalance(address);
        return this.web3.utils.fromWei(balanceWei, 'ether');
    }

    async sendETH({ fromPrivateKey, toAddress, amount, gasPriceGwei = '20', gasLimit = 21000 }) {
        if (!fromPrivateKey || !toAddress || !amount) {
            throw new Error('Missing required ETH send parameters');
        }

        const account = this.web3.eth.accounts.privateKeyToAccount(fromPrivateKey);
        const nonce = await this.web3.eth.getTransactionCount(account.address, 'pending');
        const value = this.web3.utils.toWei(amount.toString(), 'ether');

        const tx = {
            from: account.address,
            to: toAddress,
            value,
            gas: gasLimit,
            gasPrice: this.web3.utils.toWei(gasPriceGwei.toString(), 'gwei'),
            nonce
        };

        const signed = await account.signTransaction(tx);
        const receipt = await this.web3.eth.sendSignedTransaction(signed.rawTransaction);

        return {
            txHash: receipt.transactionHash,
            status: receipt.status,
            blockNumber: receipt.blockNumber,
            gasUsed: receipt.gasUsed
        };
    }

    async requestTestnetFunds(address) {
        if (!address) {
            throw new Error('Missing Ethereum address for faucet request');
        }

        if (this.faucetUrl) {
            const response = await axios.post(this.faucetUrl, { address });
            return response.data;
        }

        return {
            success: true,
            simulated: true,
            address,
            amount: '0.1',
            message: 'Simulated ETH faucet funding'
        };
    }
}

module.exports = { ETHNetworkBridge };