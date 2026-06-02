const { QuantumDeFiProtocol } = require('../src/defi/QuantumDeFi');
const { ChainStabilitySystem } = require('../src/defi/ChainStabilitySystem');

describe('ChainStabilitySystem', () => {
  test('should stay in normal mode near peg', () => {
    const stability = new ChainStabilitySystem({ targetPrice: 1, softBandBps: 100, hardBandBps: 300 });

    [1.0, 1.001, 0.999, 1.0005].forEach((p) => stability.recordPrice(p));

    const snapshot = stability.getPolicySnapshot(0.003);
    expect(snapshot.mode).toBe('normal');
    expect(snapshot.recommendedFee).toBe(0.003);
  });

  test('should move to defense mode and increase fees under deviation', () => {
    const stability = new ChainStabilitySystem({ targetPrice: 1, softBandBps: 100, hardBandBps: 300, maxFee: 0.01 });

    [1.03, 1.031, 1.029, 1.032].forEach((p) => stability.recordPrice(p));

    const snapshot = stability.getPolicySnapshot(0.003);
    expect(snapshot.mode).toBe('critical');
    expect(snapshot.recommendedFee).toBeGreaterThan(0.003);
    expect(snapshot.recommendedFee).toBeLessThanOrEqual(0.01);
  });

  test('should reject oversized swap when stressed', () => {
    const stability = new ChainStabilitySystem({
      targetPrice: 1,
      softBandBps: 100,
      hardBandBps: 200,
      maxSwapRatioNormal: 0.2,
      maxSwapRatioStressed: 0.08
    });

    [0.96, 0.95, 0.955, 0.952].forEach((p) => stability.recordPrice(p));

    const pool = { tokenA: 'QTC', tokenB: 'USWD', reserveA: 1000, reserveB: 1000 };

    expect(() => {
      stability.validateSwap(pool, 'QTC', 100); // 10% > stressed max 8%
    }).toThrow('Swap exceeds stability guardrail size limit');
  });
});

describe('QuantumDeFiProtocol + Stability Integration', () => {
  test('should apply dynamic fee and enforce guardrail in swap flow', () => {
    const protocol = new QuantumDeFiProtocol({ genesisAddress: 'genesis-address' });
    const stability = new ChainStabilitySystem({
      targetPrice: 1,
      softBandBps: 100,
      hardBandBps: 200,
      maxSwapRatioNormal: 0.2,
      maxSwapRatioStressed: 0.08,
      maxFee: 0.01
    });

    [1.04, 1.045, 1.042, 1.043].forEach((p) => stability.recordPrice(p));
    protocol.setStabilityController(stability);

    const poolId = protocol.createLiquidityPool('QTC', 'USWD', 1000, 1000, 'creator');

    expect(() => {
      protocol.swap(poolId, 'QTC', 200, 0, 'trader');
    }).toThrow('Swap exceeds stability guardrail size limit');

    const smallSwap = protocol.swap(poolId, 'QTC', 50, 0, 'trader');
    expect(smallSwap.appliedFeeRate).toBeGreaterThan(0.003);
  });
});
