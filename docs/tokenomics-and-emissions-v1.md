# QTC Tokenomics and Emissions v1

Status: Locked
Version: 1.0.0
Date: 2026-06-02

## Token Role

QTC is the native utility and security asset of Quantum Blockchain Genesis.
Primary uses:

- Validator staking
- Delegated staking
- Transaction fee settlement
- Governance participation
- Bridge mint and burn accounting

## Supply Policy Decision

Decision status: finalized and locked.

Chosen policy:

1. Hard cap with declining emissions

Final parameters:

- Max supply: 210000000 QTC
- Genesis mint: 42000000 QTC
- Emission horizon: 75 years

## Emissions Schedule (Locked)

Annual issuance targets:

- Year 1-4: 5.0%
- Year 5-10: 2.5%
- Year 10+: 1.0%

Per-epoch issuance:

- Annual target converted to epoch-level issuance using epoch duration and circulating supply.

## Genesis Allocation Framework (Draft)

Final allocation mix:

- Genesis Treasury: 25%
- Validator Bootstrap Pool: 20%
- Ecosystem Development: 20%
- Bridge Liquidity Reserve: 15%
- Community Incentives: 15%
- Emergency Reserve: 5%

Locked values:

- Total supply cap: 210000000 QTC
- Genesis mint: 42000000 QTC
- Emission horizon: 75 years

## Reward Distribution Split (Draft)

Issuance plus fee distribution targets:

- Validators: 70%
- Delegators: 20%
- Treasury: 10%

Notes:

- Current code uses validator staking reward calculations with annual rate and epoch duration.
- Runtime implementation must match this locked policy before genesis activation.

## Fees and Burn Policy

Fee model components:

- Base fee
- Priority fee
- Congestion surcharge

Burn policy:

1. No mandatory base-fee burn at genesis
2. Optional burn introduced only via governance upgrade

## Bridge Mint and Burn Accounting

Rules:

- Mint only after verified lock event on origin chain.
- Burn only for verified release requests.
- Maintain strict parity between bridged liabilities and reserves.

Controls:

- Delayed withdrawals
- Multi-party authorization
- Emergency bridge pause
- Daily reconciliation reports

## Risk and Security Considerations

Token-economic risks:

- Excessive early inflation
- Insufficient validator rewards in low-fee periods
- Bridge insolvency from accounting drift

Mitigations:

- Time-based issuance reduction
- Treasury backstop policy
- Transparent bridge reserve audits

## Locked by Governance

- Supply model and cap
- Genesis mint and allocation split
- Initial fee policy
- Reward split targets

## Deferred to Future Governance Upgrades

- Delegator lock and unbonding periods
- Treasury spending policy and limits
- Base fee burn activation
