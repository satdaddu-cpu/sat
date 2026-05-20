const { QuantumConsensus } = require('../src/consensus/QuantumConsensus');

describe('QuantumConsensus additional coverage', () => {
  let consensus;

  beforeEach(() => {
    consensus = new QuantumConsensus({});
  });

  test('should enforce validator registration constraints', () => {
    const address = 'validatorA';
    consensus.registerValidator(address, 'pub', 1500);

    expect(() => consensus.registerValidator(address, 'pub', 1500)).toThrow(
      'Validator already registered'
    );
    expect(() => consensus.registerValidator('validatorB', 'pub', 999)).toThrow(
      `Minimum stake required: ${consensus.minimumStake}`
    );
  });

  test('should manage stake updates and validator deactivation', () => {
    const address = 'validatorStake';
    consensus.registerValidator(address, 'pub', 1500);

    expect(() => consensus.removeStake(address, 99999)).toThrow('Insufficient stake to remove');
    expect(() => consensus.removeStake(address, 600)).toThrow('Remaining stake below minimum requirement');

    const newStake = consensus.addStake(address, 500, address);
    expect(newStake).toBe(2000);
    expect(consensus.validators.get(address).stake).toBe(2000);

    const remaining = consensus.removeStake(address, 2000, address);
    expect(remaining).toBe(0);
    expect(consensus.validators.get(address).isActive).toBe(false);
  });

  test('should error when selecting validators with no active validators', () => {
    const genesis = consensus.validators.get(consensus.genesisValidator);
    genesis.isActive = false;
    consensus.stakes.set(consensus.genesisValidator, 0);

    expect(() => consensus.selectValidators(1)).toThrow('No active validators available');
  });

  test('should reject invalid validators during block validation', async () => {
    await expect(
      consensus.validateBlock({ hash: 'h', previousHash: 'p', timestamp: Date.now(), data: {} }, 'missing')
    ).rejects.toThrow('Invalid or inactive validator');
  });

  test('should penalize validator when quantum validation fails', async () => {
    const validatorAddress = consensus.genesisValidator;
    const validator = consensus.validators.get(validatorAddress);
    const initialReputation = validator.reputation;

    jest.spyOn(consensus, 'performQuantumValidation').mockResolvedValue(false);

    await expect(
      consensus.validateBlock({ hash: 'h', previousHash: 'p', timestamp: Date.now(), data: {} }, validatorAddress)
    ).rejects.toThrow('Block validation failed');

    expect(validator.reputation).toBe(initialReputation - 5);
  });

  test('performQuantumValidation should reject malformed blocks and bad transactions', async () => {
    const validator = consensus.validators.get(consensus.genesisValidator);

    expect(await consensus.performQuantumValidation({}, validator)).toBe(false);
    expect(
      await consensus.performQuantumValidation(
        { hash: 'h', previousHash: 'p', timestamp: Date.now(), data: {} },
        validator
      )
    ).toBe(false);
    expect(
      await consensus.performQuantumValidation(
        {
          hash: 'h',
          previousHash: 'p',
          timestamp: Date.now(),
          data: { quantumProof: 'proof', transactions: [{ fromAddress: null, toAddress: null, amount: 1 }] }
        },
        validator
      )
    ).toBe(false);
  });

  test('should transition epoch and expose stats and validator info', () => {
    const transitionSpy = jest.spyOn(consensus, 'transitionToNextEpoch');
    consensus.lastEpochTime = Date.now() - consensus.epochDuration - 1;
    consensus.checkEpochTransition();
    expect(transitionSpy).toHaveBeenCalled();

    const proposal = consensus.createConsensusProposal(
      'proposerAddress',
      'Increase reward rate',
      'Raise staking rewards for active validators',
      { rewardRate: 0.1 }
    );
    expect(proposal.status).toBe('active');
    expect(proposal.id).toBeDefined();

    const stats = consensus.getConsensusStats();
    expect(stats.activeValidators).toBeGreaterThanOrEqual(1);
    expect(stats.totalValidators).toBeGreaterThanOrEqual(1);

    expect(consensus.getValidatorInfo('missing')).toBeNull();
    const info = consensus.getValidatorInfo(consensus.genesisValidator);
    expect(info.currentStake).toBeDefined();
    expect(info.votingPower).toBeDefined();
  });

  test('should slash validator and update stake and reputation', () => {
    const address = 'slashTarget';
    consensus.registerValidator(address, 'pub', 2000);
    const beforeStake = consensus.stakes.get(address);
    const beforeReputation = consensus.validators.get(address).reputation;

    consensus.slashValidator(address, 'double-sign');

    expect(consensus.stakes.get(address)).toBeLessThan(beforeStake);
    expect(consensus.validators.get(address).reputation).toBe(beforeReputation - 20);
  });
});
