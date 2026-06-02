# Validator Operations Guide

Status: Locked
Version: 1.0.0

## Validator Baseline

- Maintain minimum stake requirement.
- Operate reliable infrastructure with monitoring.
- Keep signing keys in secure environments.

## Recommended Infrastructure

- Dedicated validator node
- Dedicated sentry or RPC separation
- Redundant networking and power
- Centralized logging and alerting

## Key Management

- Hardware-backed signing keys preferred.
- Strict access control and rotation policy.
- Backup and recovery procedures documented and tested.

## Monitoring

Track and alert on:

- Missed slots
- Signing latency
- Peer health
- Disk and memory pressure
- Unexpected process restarts

## Maintenance Windows

- Announce expected downtime in advance.
- Keep downtime below policy thresholds.
- Validate full sync and signing health after maintenance.

## Slashing Risk Controls

- Prevent double-signing with strict signer lock discipline.
- Use anti-equivocation safeguards.
- Monitor bridge behavior and compliance obligations.

## Incident Reporting

- Immediate report for safety-impacting incidents.
- Share timeline, impact, and mitigation steps.
- Participate in postmortem process.
