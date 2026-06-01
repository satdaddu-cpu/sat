// XRPBridge.js
// Quantum Blockchain ↔ XRP Bridge

const EventEmitter = require('events');

class XRPBridge extends EventEmitter {
    constructor() {
        super();
        this.xrpLiquidity = 0;
        this.qtcLiquidity = 0;
        this.liquidityProviders = new Map(); // address -> {qtc, xrp}
        this.balances = new Map(); // XRP balances by address
    }

    // Add liquidity to the pool
    addLiquidity(provider, qtcAmount, xrpAmount) {
        this.qtcLiquidity += qtcAmount;
        this.xrpLiquidity += xrpAmount;
        if (!this.liquidityProviders.has(provider)) {
            this.liquidityProviders.set(provider, { qtc: 0, xrp: 0 });
        }
        const lp = this.liquidityProviders.get(provider);
        lp.qtc += qtcAmount;
        lp.xrp += xrpAmount;
        this.emit('liquidityAdded', { provider, qtcAmount, xrpAmount });
    }

    // Remove liquidity from the pool
    removeLiquidity(provider, qtcAmount, xrpAmount) {
        if (!this.liquidityProviders.has(provider)) throw new Error('Not a provider');
        const lp = this.liquidityProviders.get(provider);
        if (lp.qtc < qtcAmount || lp.xrp < xrpAmount) throw new Error('Insufficient liquidity');
        lp.qtc -= qtcAmount;
        lp.xrp -= xrpAmount;
        this.qtcLiquidity -= qtcAmount;
        this.xrpLiquidity -= xrpAmount;
        this.emit('liquidityRemoved', { provider, qtcAmount, xrpAmount });
    }

    // Swap QTC for XRP
    swapQTCforXRP(user, qtcAmount) {
        if (qtcAmount > this.qtcLiquidity) throw new Error('Insufficient QTC liquidity');
        // Simple constant product AMM (Uniswap v1 style)
        const xrpOut = this.getAmountOut(qtcAmount, this.qtcLiquidity, this.xrpLiquidity);
        this.qtcLiquidity += qtcAmount;
        this.xrpLiquidity -= xrpOut;
        this.emit('swap', { user, from: 'QTC', to: 'XRP', qtcAmount, xrpOut });
        return xrpOut;
    }

    // Swap XRP for QTC
    swapXRPforQTC(user, xrpAmount) {
        if (xrpAmount > this.xrpLiquidity) throw new Error('Insufficient XRP liquidity');
        const qtcOut = this.getAmountOut(xrpAmount, this.xrpLiquidity, this.qtcLiquidity);
        this.xrpLiquidity += xrpAmount;
        this.qtcLiquidity -= qtcOut;
        this.emit('swap', { user, from: 'XRP', to: 'QTC', xrpAmount, qtcOut });
        return qtcOut;
    }

    // AMM formula: x * y = k
    getAmountOut(amountIn, reserveIn, reserveOut) {
        const amountInWithFee = amountIn * 0.997; // 0.3% fee
        const numerator = amountInWithFee * reserveOut;
        const denominator = reserveIn + amountInWithFee;
        return numerator / denominator;
    }

    getReserves() {
        return { qtc: this.qtcLiquidity, xrp: this.xrpLiquidity };
    }

    // Get a simulated XRP wallet balance
    getXRPBalance(address) {
        return this.balances.get(address) || 0;
    }

    // Credit XRP to an on-ledger address in the bridge ledger
    mintXRP(address, amount) {
        if (!address) throw new Error('Invalid XRP address');
        if (amount <= 0) throw new Error('Invalid XRP amount');
        const current = this.balances.get(address) || 0;
        this.balances.set(address, current + amount);
        this.emit('xrpMint', { address, amount });
        return this.balances.get(address);
    }

    // Simulate an on-ledger XRP transfer between two addresses
    transferXRP(from, to, amount) {
        if (!from || !to) throw new Error('Invalid XRP address');
        if (amount <= 0) throw new Error('Invalid XRP amount');
        const fromBalance = this.getXRPBalance(from);
        if (fromBalance < amount) throw new Error('Insufficient XRP balance');
        this.balances.set(from, fromBalance - amount);
        const toBalance = this.getXRPBalance(to);
        this.balances.set(to, toBalance + amount);
        this.emit('xrpTransfer', { from, to, amount });
        return { fromBalance: this.balances.get(from), toBalance: this.balances.get(to) };
    }
}

module.exports = { XRPBridge };
