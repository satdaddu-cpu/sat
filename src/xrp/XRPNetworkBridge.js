const xrpl = require('xrpl');
const axios = require('axios');

class XRPNetworkBridge {
    constructor(config = {}) {
        this.networkUrl = config.networkUrl || process.env.XRPL_NETWORK_URL || 'wss://s.altnet.rippletest.net:51233';
        this.faucetUrl = config.faucetUrl || process.env.XRPL_TESTNET_FAUCET_URL || 'https://faucet.altnet.rippletest.net/accounts';
        this.client = new xrpl.Client(this.networkUrl);
        this.connected = false;
    }

    async connect() {
        if (!this.connected) {
            await this.client.connect();
            this.connected = true;
        }
    }

    async disconnect() {
        if (this.connected) {
            await this.client.disconnect();
            this.connected = false;
        }
    }

    generateWallet() {
        const wallet = xrpl.Wallet.generate();
        return {
            address: wallet.classicAddress,
            seed: wallet.seed,
            publicKey: wallet.publicKey,
            privateKey: wallet.privateKey
        };
    }

    async requestTestnetFunds(address) {
        if (!address) {
            throw new Error('Missing XRP address for faucet request');
        }

        const response = await axios.post(this.faucetUrl, { destination: address });
        const data = response.data;

        if (!data || data.error || data.errors || data.result === 'error') {
            const errorMessage = data?.error || data?.errors || data?.result || 'Unknown faucet error';
            throw new Error(`XRP faucet request failed: ${JSON.stringify(errorMessage)}`);
        }

        return data;
    }

    async sendXRP({ fromAddress, fromSecret, toAddress, amount, memo }) {
        if (!fromAddress || !fromSecret || !toAddress || !amount) {
            throw new Error('Missing required XRP send parameters');
        }

        await this.connect();

        const wallet = xrpl.Wallet.fromSeed(fromSecret);
        if (wallet.classicAddress !== fromAddress) {
            throw new Error('Provided secret does not match fromAddress');
        }

        const prepared = await this.client.autofill({
            TransactionType: 'Payment',
            Account: fromAddress,
            Amount: xrpl.xrpToDrops(amount.toString()),
            Destination: toAddress,
            Memos: memo ? [{
                Memo: {
                    MemoType: xrpl.convertStringToHex('text'),
                    MemoData: xrpl.convertStringToHex(memo)
                }
            }] : undefined
        });

        const signed = wallet.sign(prepared);
        const result = await this.client.submitAndWait(signed.tx_blob);

        if (result.result.meta.TransactionResult !== 'tesSUCCESS') {
            throw new Error(`XRP transaction failed: ${result.result.meta.TransactionResult}`);
        }

        return {
            txHash: result.result.tx_json.hash,
            ledgerIndex: result.result.ledger_index,
            deliveredAmount: result.result.delivered_amount || amount,
            result: result.result.meta.TransactionResult
        };
    }
}

module.exports = { XRPNetworkBridge };
