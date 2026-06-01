const crypto = require('crypto');

class StablecoinBridge {
    constructor(quantumBlockchain, bridgeFee = 0.001) {
        this.quantumBlockchain = quantumBlockchain;
        this.bridgeFee = bridgeFee; // 0.1%
        this.stablecoinBalances = new Map();
        this.totalStablecoinMinted = 0;
        this.pendingTransfers = new Map();
    }

    getStablecoinBalance(address, token = 'USWD') {
        const key = `${token}:${address}`;
        return this.stablecoinBalances.get(key) || 0;
    }

    creditStablecoin(address, amount, token = 'USWD') {
        const key = `${token}:${address}`;
        const current = this.stablecoinBalances.get(key) || 0;
        this.stablecoinBalances.set(key, current + amount);
    }

    async burnQuantumToMintStablecoin(quantumSender, stablecoinRecipient, amountOut, token = 'USWD') {
        if (amountOut <= 0) {
            throw new Error('Target stablecoin amount must be greater than zero');
        }

        const requiredBurn = amountOut / (1 - this.bridgeFee);
        const burnAmount = Number(requiredBurn.toFixed(6));
        const fee = Number((burnAmount - amountOut).toFixed(6));

        const balance = this.quantumBlockchain.getBalance(quantumSender);
        if (balance < burnAmount) {
            throw new Error('Insufficient quantum token balance for stablecoin burn');
        }

        const transferId = crypto.randomUUID();
        const burnTransaction = {
            fromAddress: quantumSender,
            toAddress: null,
            amount: burnAmount,
            type: 'stablecoin_burn',
            stablecoinRecipient,
            token,
            transferId,
            timestamp: Date.now()
        };

        this.quantumBlockchain.addTransaction(burnTransaction);
        this.creditStablecoin(stablecoinRecipient, amountOut, token);
        this.totalStablecoinMinted += amountOut;

        this.pendingTransfers.set(transferId, {
            quantumSender,
            stablecoinRecipient,
            token,
            burnAmount,
            amountOut,
            fee,
            status: 'completed',
            timestamp: Date.now()
        });

        return {
            transferId,
            burnAmount,
            stablecoinMinted: amountOut,
            fee,
            token,
            stablecoinRecipient
        };
    }
}

module.exports = { StablecoinBridge };
