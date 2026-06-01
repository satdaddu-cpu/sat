// ETHBridge.js
// Quantum Blockchain ↔ Ethereum Bridge

const EventEmitter = require('events');

class ETHBridge extends EventEmitter {
    constructor() {
        super();
        this.ethLiquidity = 0;
        this.qtcLiquidity = 0;
        this.liquidityProviders = new Map(); // address -> {qtc, eth}
    }

    // Add liquidity to the pool
    addLiquidity(provider, qtcAmount, ethAmount) {
        this.qtcLiquidity += qtcAmount;
        this.ethLiquidity += ethAmount;
        if (!this.liquidityProviders.has(provider)) {
            this.liquidityProviders.set(provider, { qtc: 0, eth: 0 });
        }
        const lp = this.liquidityProviders.get(provider);
        lp.qtc += qtcAmount;
        lp.eth += ethAmount;
        this.emit('liquidityAdded', { provider, qtcAmount, ethAmount });
    }

    // Remove liquidity from the pool
    removeLiquidity(provider, qtcAmount, ethAmount) {
        if (!this.liquidityProviders.has(provider)) throw new Error('Not a provider');
        const lp = this.liquidityProviders.get(provider);
        if (lp.qtc < qtcAmount || lp.eth < ethAmount) throw new Error('Insufficient liquidity');
        lp.qtc -= qtcAmount;
        lp.eth -= ethAmount;
        this.qtcLiquidity -= qtcAmount;
        this.ethLiquidity -= ethAmount;
        this.emit('liquidityRemoved', { provider, qtcAmount, ethAmount });
    }

    // Swap QTC for ETH
    swapQTCforETH(user, qtcAmount) {
        if (qtcAmount > this.qtcLiquidity) throw new Error('Insufficient QTC liquidity');
        // Simple constant product AMM (Uniswap v1 style)
        const ethOut = this.getAmountOut(qtcAmount, this.qtcLiquidity, this.ethLiquidity);
        this.qtcLiquidity += qtcAmount;
        this.ethLiquidity -= ethOut;
        this.emit('swap', { user, from: 'QTC', to: 'ETH', qtcAmount, ethOut });
        return ethOut;
    }

    // Swap ETH for QTC
    swapETHforQTC(user, ethAmount) {
        if (ethAmount > this.ethLiquidity) throw new Error('Insufficient ETH liquidity');
        const qtcOut = this.getAmountOut(ethAmount, this.ethLiquidity, this.qtcLiquidity);
        this.ethLiquidity += ethAmount;
        this.qtcLiquidity -= qtcOut;
        this.emit('swap', { user, from: 'ETH', to: 'QTC', ethAmount, qtcOut });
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
        return { qtc: this.qtcLiquidity, eth: this.ethLiquidity };
    }
}

module.exports = { ETHBridge };
