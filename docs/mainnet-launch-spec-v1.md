# Quantum Blockchain Genesis Mainnet Launch Specification v1

Status: Locked
Version: 1.0.0
Date: 2026-06-02

## 1. Network Overview

Quantum Blockchain Genesis is a standalone Layer-1 network with native asset QTC, hybrid PoS consensus, and bridge integrations for BTC, ETH, and XRP.

Network identity parameters:

- Chain name: Quantum Blockchain Genesis
- Symbol: QTC
- Network ID: quantum-genesis-mainnet
- Chain ID: 1

## 2. Consensus Specification

Consensus model:

- Type: Hybrid PoS
- Epoch duration: 600000 ms (10 minutes)
- Maximum validators: 21
- Minimum validator stake: 100000 QTC
- Voting power formula: stake * (0.5 + reputation/100)
- Delegated staking: enabled

Validator participation:

- Only active validators with stake >= minimum stake are eligible.
- Validator set is derived from active validators and bounded by max validator count.

## 3. Validator Requirements

Validator baseline requirements:

- Maintain stake above minimum threshold.
- Maintain uptime and signing reliability.
- Run monitored infrastructure with secure key management.

Operational minimums:

- 24/7 node operations with alerting.
- HSM or equivalent secure signer recommended.
- Dual-region failover strongly recommended.

## 4. Genesis Ceremony

Genesis ceremony lock steps:

1. Freeze and hash-lock genesis.mainnet.json.
2. Collect and verify validator keys and identities.
3. Generate deterministic genesis hash from frozen artifact.
4. Conduct multi-party verification and sign-off.
5. Publish final genesis artifact and hash to immutable channels.
6. Start chain at the announced genesis timestamp.

## 5. Block Production Rules

Mainnet block production is deterministic and slot based:

- Slot time: 6 seconds
- Proposer selection: round robin over active validator set sorted by voting power
- Missed slots: counted and exposed in validator performance metrics
- Finality target: 2/3 weighted commit signatures

Note:

- Runtime implementation must conform to this locked spec before launch.
- This document is the normative reference for validator operations.

## 6. Slashing Conditions

Slashing policy:

- Double signing: 10% slash
- Downtime: 1% to 5% slash based on severity window
- Malicious bridge behavior: immediate validator removal and governance escalation

Enforcement:

- Slashing events must be on-chain and auditable.
- Appeals process and review window must be documented before launch.

## 7. Governance

Governance scope:

- Parameter updates
- Emergency pauses
- Validator admissions and removals
- Protocol upgrades

Governance requirements:

- Voting periods and quorum thresholds must be published before mainnet freeze.
- Governance decisions affecting safety must have delayed execution windows.
- Any protocol change must increment lockId and produce a new signed hash manifest.

## 8. Bridge Operations

Bridge model requirements:

- No single operator custody model
- Threshold signatures for custody actions
- Delayed withdrawals for anomaly detection
- Circuit breaker for emergency halt

Accounting requirements:

- Strict mint and burn parity
- Public proof reporting and reserve reconciliation

## 9. Emergency Procedures

Emergency controls:

- Circuit breaker activation for bridge anomalies
- Validator quorum emergency halt procedure
- Incident response workflow with timestamps and public postmortem

Recovery requirements:

- Defined rollback and restart criteria
- Deterministic replay and state reconciliation process

## 10. Upgrade Policy

Upgrade principles:

- Backward compatible upgrades preferred
- Hard forks only with explicit governance approval
- Mandatory testnet soak period before mainnet activation

Release gates:

1. Test coverage and fuzzing thresholds met
2. Security review completed
3. External audit findings resolved
4. Mainnet release candidate signed

## Appendix A: Current Implementation Defaults

From implementation at draft time:

- Mining reward per block: 100 QTC
- Base fee rate: 0.01
- Priority fee rate: 0.002
- Minimum transaction fee: 0.1
- Congestion target: 10 pending transactions
- Max congestion surcharge rate: 0.04

## Appendix B: Locked Economic Decisions

- Supply policy: hard cap with declining emissions
- Max supply: 210000000 QTC
- Genesis mint: 42000000 QTC
- Allocation split: treasury 25%, validator bootstrap 20%, ecosystem 20%, bridge reserve 15%, community 15%, emergency 5%
