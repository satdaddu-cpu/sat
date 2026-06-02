# Security Model

Status: Locked
Version: 1.0.0

## Security Objectives

- Preserve consensus safety and liveness.
- Prevent unauthorized asset mint, burn, or transfer.
- Detect and contain bridge anomalies quickly.
- Maintain auditability of protocol-critical actions.

## Threat Model

Primary threat categories:

- Validator key compromise
- Byzantine validator collusion
- Bridge signer compromise
- RPC and infrastructure compromise
- Economic manipulation and fee market abuse

## Trust Assumptions

- Less than one-third weighted voting power is Byzantine for normal operation.
- Threshold signer quorum remains uncompromised.
- Core software release process integrity is maintained.

## Core Controls

Consensus controls:

- Stake and reputation weighted voting
- Slashing for slashable offenses
- Validator admission and removal policy

Bridge controls:

- Threshold signing
- Delayed withdrawals
- Circuit breaker and emergency pause

Operational controls:

- Key rotation and hardware-backed key storage
- Reproducible builds and signed releases
- Continuous monitoring and incident response

## Security Invariants

- No mint without valid authorization and verifiable backing event.
- No release without burn confirmation and policy checks.
- Slashing events are deterministic and auditable.
- Governance actions affecting safety are delayed and transparent.

## Incident Response

- Severity classification and triage timeline
- Emergency freeze criteria
- Public communication and postmortem publication
- Recovery and replay procedure
