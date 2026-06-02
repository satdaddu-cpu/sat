/**
 * ChainStabilitySystem adds peg-defense and usability guardrails for AMM swaps.
 * It is framework-agnostic and can be attached to QuantumDeFiProtocol.
 */
class ChainStabilitySystem {
    constructor(options = {}) {
        this.targetPrice = options.targetPrice ?? 1;
        this.windowSize = options.windowSize ?? 20;
        this.maxFee = options.maxFee ?? 0.01; // 1%
        this.minFee = options.minFee ?? 0.001; // 0.1%
        this.softBandBps = options.softBandBps ?? 100; // 1%
        this.hardBandBps = options.hardBandBps ?? 300; // 3%
        this.maxSwapRatioNormal = options.maxSwapRatioNormal ?? 0.2;
        this.maxSwapRatioStressed = options.maxSwapRatioStressed ?? 0.08;
        this.baseFee = options.baseFee ?? 0.003;
        this.priceHistory = [];
    }

    recordPrice(price, timestamp = Date.now()) {
        if (!Number.isFinite(price) || price <= 0) {
            throw new Error('Invalid price input');
        }

        this.priceHistory.push({ price, timestamp });
        if (this.priceHistory.length > this.windowSize) {
            this.priceHistory.shift();
        }
    }

    getCurrentPrice() {
        if (this.priceHistory.length === 0) return this.targetPrice;
        return this.priceHistory[this.priceHistory.length - 1].price;
    }

    getTWAP() {
        if (this.priceHistory.length === 0) return this.targetPrice;

        const total = this.priceHistory.reduce((sum, point) => sum + point.price, 0);
        return total / this.priceHistory.length;
    }

    getDeviationBps() {
        const twap = this.getTWAP();
        return ((twap - this.targetPrice) / this.targetPrice) * 10000;
    }

    getMode() {
        const deviationAbs = Math.abs(this.getDeviationBps());
        if (deviationAbs >= this.hardBandBps) return 'critical';
        if (deviationAbs >= this.softBandBps) return 'defense';
        return 'normal';
    }

    getRecommendedFee(defaultFee = this.baseFee) {
        const deviationAbs = Math.abs(this.getDeviationBps());
        const mode = this.getMode();

        if (mode === 'normal') {
            return this.clamp(defaultFee, this.minFee, this.maxFee);
        }

        // Increase fee with deviation to reduce speculative pressure during stress.
        const stressMultiplier = 1 + (deviationAbs / 1000);
        return this.clamp(defaultFee * stressMultiplier, this.minFee, this.maxFee);
    }

    getMaxSwapRatio() {
        return this.getMode() === 'normal' ? this.maxSwapRatioNormal : this.maxSwapRatioStressed;
    }

    validateSwap(pool, tokenIn, amountIn) {
        if (!pool || amountIn <= 0) {
            throw new Error('Invalid swap validation input');
        }

        const reserveIn = tokenIn === pool.tokenA ? pool.reserveA : pool.reserveB;
        if (!Number.isFinite(reserveIn) || reserveIn <= 0) {
            throw new Error('Invalid pool reserve state');
        }

        const maxIn = reserveIn * this.getMaxSwapRatio();
        if (amountIn > maxIn) {
            throw new Error('Swap exceeds stability guardrail size limit');
        }
    }

    getPolicySnapshot(defaultFee = this.baseFee) {
        return {
            targetPrice: this.targetPrice,
            currentPrice: this.getCurrentPrice(),
            twap: this.getTWAP(),
            deviationBps: this.getDeviationBps(),
            mode: this.getMode(),
            recommendedFee: this.getRecommendedFee(defaultFee),
            maxSwapRatio: this.getMaxSwapRatio()
        };
    }

    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
}

module.exports = { ChainStabilitySystem };