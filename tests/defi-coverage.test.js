const { QuantumSmartContract, QuantumDeFiProtocol } = require('../src/defi/QuantumDeFi');

describe('QuantumDeFi additional coverage', () => {
  let defi;

  beforeEach(() => {
    defi = new QuantumDeFiProtocol({});
  });

  test('smart contract should execute ABI functions and reject unknown functions', () => {
    const abi = {
      setValue(params) {
        this.updateState('value', params.value);
        return this.getState('value');
      }
    };
    const contract = new QuantumSmartContract('qb1contract', 'quantum_bytecode_abc', abi);

    expect(contract.execute('setValue', { value: 42 }, 'sender')).toBe(42);
    expect(contract.getState('value')).toBe(42);
    expect(() => contract.execute('missingFn', {}, 'sender')).toThrow(
      'Function missingFn not found in contract'
    );
  });

  test('should validate add/remove liquidity edge cases', () => {
    const poolId = defi.createLiquidityPool('A', 'B', 1000, 1000, 'creator');

    expect(() => defi.addLiquidity(poolId, 0, 100, 'lp')).toThrow('Invalid liquidity amounts');
    expect(() => defi.addLiquidity('missing', 100, 100, 'lp')).toThrow('Pool not found');

    const badPoolId = defi.createLiquidityPool('C', 'D', 1, 1, 'creator');
    const badPool = defi.liquidityPools.get(badPoolId);
    badPool.reserveA = 0;
    expect(() => defi.addLiquidity(badPoolId, 10, 10, 'lp')).toThrow('Invalid pool state');

    expect(() => defi.removeLiquidity(poolId, 999999, 'creator')).toThrow('Insufficient liquidity tokens');
  });

  test('should validate swap error branches', () => {
    const poolId = defi.createLiquidityPool('A', 'B', 1000, 2000, 'creator');

    expect(() => defi.swap(poolId, 'A', 10, -1, 'trader')).toThrow('Invalid minimum output amount');
    expect(() => defi.swap(poolId, 'UNKNOWN', 10, 0, 'trader')).toThrow('Invalid token');
    expect(() => defi.swap(poolId, 'A', 10, 999999, 'trader')).toThrow('Insufficient output amount');

    const depletedId = defi.createLiquidityPool('X', 'Y', 1000, 1000, 'creator');
    const depleted = defi.liquidityPools.get(depletedId);
    depleted.reserveB = 0;
    expect(() => defi.swap(depletedId, 'X', 10, 0, 'trader')).toThrow('Insufficient liquidity');
  });

  test('should cover staking operations and rewards', () => {
    const stakingPoolId = defi.createStakingPool('TOKEN', 'REWARD', 1, 'creator');

    expect(() => defi.stake('missing', 10, 'alice')).toThrow('Staking pool not found');
    expect(() => defi.unstake(stakingPoolId, 10, 'alice')).toThrow('Insufficient staked amount');
    expect(() => defi.claimRewards(stakingPoolId, 'alice')).toThrow('No staking found');

    const stakerInfo = defi.stake(stakingPoolId, 100, 'alice');
    expect(stakerInfo.stakedAmount).toBe(100);

    const unstaked = defi.unstake(stakingPoolId, 40, 'alice');
    expect(unstaked.stakedAmount).toBe(60);

    const rewards = defi.claimRewards(stakingPoolId, 'alice');
    expect(rewards).toBeGreaterThanOrEqual(0);
    expect(defi.earned(defi.stakingPools.get(stakingPoolId), 'missing')).toBe(0);
  });

  test('should cover lending lifecycle and validation errors', () => {
    const lendingPoolId = defi.createLendingPool('ASSET', 0.05, 150, 'creator');

    expect(() => defi.supply('missing', 100, 'lender')).toThrow('Lending pool not found');
    expect(() => defi.borrow('missing', 10, 20, 'borrower')).toThrow('Lending pool not found');
    expect(() => defi.borrow(lendingPoolId, 10, 10, 'borrower')).toThrow('Insufficient collateral');
    expect(() => defi.borrow(lendingPoolId, 10, 100, 'borrower')).toThrow('Insufficient liquidity');

    defi.supply(lendingPoolId, 1000, 'lender');
    const borrowerInfo = defi.borrow(lendingPoolId, 100, 200, 'borrower');
    expect(borrowerInfo.borrowed).toBe(100);

    expect(() => defi.repay(lendingPoolId, 1000, 'borrower')).toThrow('Invalid repayment amount');
    const repaid = defi.repay(lendingPoolId, 50, 'borrower');
    expect(repaid.repaidAmount).toBe(50);
    expect(repaid.collateralReturned).toBeGreaterThan(0);
  });

  test('should create governance proposals', () => {
    const proposal = defi.createProposal('Improve fees', 'Reduce protocol fee', 'alice');

    expect(proposal.id).toBeDefined();
    expect(proposal.voters).toBeInstanceOf(Set);
    expect(proposal.votesFor).toBe(0);
  });
});
