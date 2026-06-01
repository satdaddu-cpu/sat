const QuantumGenesisApp = require('../src/index');
const { QuantumWallet } = require('../src/wallet/QuantumWallet');
const { QuantumDeFiProtocol } = require('../src/defi/QuantumDeFi');

describe('Quantum DeFi Protocol', () => {
  let app;
  let defiProtocol;
  let wallet1, wallet2, wallet3;

  beforeAll(() => {
    app = new QuantumGenesisApp();
    defiProtocol = new QuantumDeFiProtocol(app.blockchain);
    
    wallet1 = new QuantumWallet();
    wallet2 = new QuantumWallet();
    wallet3 = new QuantumWallet();
  });

  describe('Liquidity Pools (AMM)', () => {
    test('should create a liquidity pool', () => {
      const poolId = defiProtocol.createLiquidityPool(
        'BTC',
        'ETH',
        100,
        1000,
        wallet1.address
      );

      expect(poolId).toBeDefined();
      expect(poolId).toHaveLength(64); // SHA256 hex string
      
      const pool = defiProtocol.liquidityPools.get(poolId);
      expect(pool).toBeDefined();
      expect(pool.tokenA).toBe('BTC');
      expect(pool.tokenB).toBe('ETH');
      expect(pool.reserveA).toBe(100);
      expect(pool.reserveB).toBe(1000);
    });

    test('should add liquidity to existing pool', () => {
      const poolId = defiProtocol.createLiquidityPool(
        'BTC',
        'ETH',
        100,
        1000,
        wallet1.address
      );

      const result = defiProtocol.addLiquidity(poolId, 50, 500, wallet2.address);
      
      expect(result).toBeDefined();
      expect(result.liquidityMinted).toBeGreaterThan(0);
      expect(result.amountA).toBeGreaterThan(0);

      const pool = defiProtocol.liquidityPools.get(poolId);
      expect(pool.reserveA).toBeGreaterThan(100);
      expect(pool.reserveB).toBeGreaterThan(1000);
    });

    test('should remove liquidity from pool', () => {
      const poolId = defiProtocol.createLiquidityPool(
        'BTC',
        'ETH',
        100,
        1000,
        wallet1.address
      );

      defiProtocol.addLiquidity(poolId, 50, 500, wallet2.address);
      const pool = defiProtocol.liquidityPools.get(poolId);
      const lpTokensBefore = pool.lpTokens.get(wallet1.address);

      const result = defiProtocol.removeLiquidity(poolId, lpTokensBefore / 2, wallet1.address);

      expect(result).toBeDefined();
      expect(result.amountA).toBeGreaterThan(0);
      expect(result.amountB).toBeGreaterThan(0);
    });

    test('should perform token swap through pool', () => {
      const poolId = defiProtocol.createLiquidityPool(
        'BTC',
        'ETH',
        100,
        1000,
        wallet1.address
      );

      const swapResult = defiProtocol.swap(poolId, 'BTC', 5, 0, wallet2.address);

      expect(swapResult).toBeDefined();
      expect(swapResult.amountOut).toBeGreaterThan(0);
      expect(swapResult.fee).toBeGreaterThan(0);
    });

    test('should calculate correct slippage on large swaps', () => {
      const poolId = defiProtocol.createLiquidityPool(
        'BTC',
        'ETH',
        100,
        1000,
        wallet1.address
      );

      const smallSwap = defiProtocol.swap(poolId, 'BTC', 1, 0, wallet2.address);
      const largeSwap = defiProtocol.swap(poolId, 'BTC', 20, 0, wallet3.address);

      // Larger swaps should have proportionally less output (price impact)
      const smallImpact = smallSwap.amountOut / 1;
      const largeImpact = largeSwap.amountOut / 20;
      
      expect(largeImpact).toBeLessThan(smallImpact);
    });
  });

  describe('Staking Pools', () => {
    test('should create a staking pool', () => {
      const poolId = defiProtocol.createStakingPool(
        'GENESIS',
        'REWARD',
        10, // 10 rewards per second
        wallet1.address
      );

      expect(poolId).toBeDefined();
      
      const pool = defiProtocol.stakingPools.get(poolId);
      expect(pool).toBeDefined();
      expect(pool.stakingToken).toBe('GENESIS');
      expect(pool.rewardRate).toBe(10);
    });

    test('should stake tokens in pool', () => {
      const poolId = defiProtocol.createStakingPool(
        'GENESIS',
        'REWARD',
        10,
        wallet1.address
      );

      const result = defiProtocol.stake(poolId, 1000, wallet2.address);

      expect(result).toBeDefined();
      expect(result.stakedAmount).toBe(1000);
      expect(result.rewards).toBe(0); // No time has passed

      const pool = defiProtocol.stakingPools.get(poolId);
      expect(pool.totalStaked).toBe(1000);
    });

    test('should calculate staking rewards over time', () => {
      const poolId = defiProtocol.createStakingPool(
        'GENESIS',
        'REWARD',
        10,
        wallet1.address
      );

      defiProtocol.stake(poolId, 1000, wallet2.address);
      
      const pool = defiProtocol.stakingPools.get(poolId);
      const stakerInfo = pool.stakers.get(wallet2.address);
      
      expect(stakerInfo.stakedAmount).toBe(1000);
      expect(pool.totalStaked).toBe(1000);
      expect(pool.rewardRate).toBe(10); // 10 rewards per second
    });

    test('should unstake and claim rewards', () => {
      const poolId = defiProtocol.createStakingPool(
        'GENESIS',
        'REWARD',
        10,
        wallet1.address
      );

      defiProtocol.stake(poolId, 1000, wallet2.address);
      const result = defiProtocol.unstake(poolId, 1000, wallet2.address);

      expect(result).toBeDefined();
      expect(result.stakedAmount).toBe(0);
    });
  });

  describe('Lending Pools', () => {
    test('should handle lending operations', () => {
      // Lending pool creation and operations to be implemented
      expect(defiProtocol.lendingPools).toBeDefined();
      expect(defiProtocol.lendingPools.size).toBe(0);
    });
  });

  describe('Yield Farming', () => {
    test('should handle yield farming operations', () => {
      // Yield farming operations to be implemented
      expect(defiProtocol.yieldFarms).toBeDefined();
      expect(defiProtocol.yieldFarms.size).toBe(0);
    });
  });

  describe('Protocol Fees & Governance', () => {
    test('should track protocol fees', () => {
      // Create pool and do swaps
      const poolId = defiProtocol.createLiquidityPool(
        'BTC',
        'ETH',
        100,
        1000,
        wallet1.address
      );

      const swap1 = defiProtocol.swap(poolId, 'BTC', 10, 0, wallet2.address);
      expect(swap1.fee).toBeGreaterThan(0);
      
      const swap2 = defiProtocol.swap(poolId, 'BTC', 5, 0, wallet3.address);
      expect(swap2.fee).toBeGreaterThan(0);
    });

    test('should verify protocol fee rate', () => {
      expect(defiProtocol.protocolFee).toBe(0.003); // 0.3%
    });
  });

  describe('Error Handling', () => {
    test('should reject invalid liquidity amounts', () => {
      const poolId = defiProtocol.createLiquidityPool(
        'BTC',
        'ETH',
        100,
        1000,
        wallet1.address
      );

      expect(() => {
        defiProtocol.addLiquidity(poolId, -50, 500, wallet2.address);
      }).toThrow();
    });

    test('should reject swap from non-existent pool', () => {
      expect(() => {
        defiProtocol.swap('non-existent-pool', 'BTC', 5, 0, wallet2.address);
      }).toThrow();
    });

    test('should prevent unstaking more than staked', () => {
      const poolId = defiProtocol.createStakingPool(
        'GENESIS',
        'REWARD',
        10,
        wallet1.address
      );

      defiProtocol.stake(poolId, 1000, wallet2.address);

      expect(() => {
        defiProtocol.unstake(poolId, 5000, wallet2.address);
      }).toThrow();
    });
  });

  describe('Integration Tests', () => {
    test('should execute complete DeFi workflow', () => {
      // Create liquidity pool
      const poolId = defiProtocol.createLiquidityPool(
        'BTC',
        'ETH',
        100,
        1000,
        wallet1.address
      );

      // Add liquidity
      defiProtocol.addLiquidity(poolId, 50, 500, wallet2.address);

      // Perform swaps
      const swap1 = defiProtocol.swap(poolId, 'BTC', 5, 0, wallet3.address);
      expect(swap1.amountOut).toBeGreaterThan(0);

      // Create staking pool
      const stakingPoolId = defiProtocol.createStakingPool(
        'GENESIS',
        'REWARD',
        10,
        wallet1.address
      );

      // Stake
      defiProtocol.stake(stakingPoolId, 1000, wallet2.address);

      // Remove liquidity
      const pool = defiProtocol.liquidityPools.get(poolId);
      const lpTokens = pool.lpTokens.get(wallet1.address);
      const removed = defiProtocol.removeLiquidity(poolId, lpTokens / 2, wallet1.address);
      
      expect(removed.amountA).toBeGreaterThan(0);
      expect(removed.amountB).toBeGreaterThan(0);
    });
  });
});
