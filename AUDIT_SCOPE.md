# Audit Scope

Status: Locked
Version: 1.0.0

## Objective

Define the minimum external audit scope required before mainnet launch.

## In-Scope Components

- Consensus logic and validator state transitions
- Slashing logic and offense classification
- Token issuance and reward distribution logic
- Fee accounting and congestion logic
- Bridge lock, mint, burn, and release flows
- Governance actions affecting safety-critical parameters

## Required Audit Tracks

1. Security architecture review
2. Cryptography and signature usage review
3. Bridge threat model and implementation review
4. Economic model and game-theory review
5. Operational readiness and incident response review

## Test Expectations

- Unit and integration coverage for safety-critical paths
- Adversarial and fuzz testing for consensus and bridge paths
- Determinism checks for genesis and state transitions
- Load and fault injection testing for validator network

## Deliverables

- Findings report with severity ratings
- Reproduction steps for each issue
- Remediation guidance and validation notes
- Final attestation after fixes and retest

## Exit Criteria

- No unresolved critical findings
- No unresolved high findings in consensus or bridge components
- Governance approval of residual medium-risk findings
- Public summary of audit outcomes
