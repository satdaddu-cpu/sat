# Genesis Ceremony Runbook

Status: Locked
Version: 1.0.0

## Purpose

Define a reproducible and auditable process to initialize mainnet genesis.

## Inputs

- Frozen genesis.mainnet.json
- Validator public keys and identity attestations
- Initial balances and allocation table
- Signed release artifact checksums

## Ceremony Steps

1. Freeze candidate genesis artifact and publish hash.
2. Validate artifact determinism across independent operators.
3. Verify validator key ownership and stake commitments.
4. Generate final genesis hash and signed manifest.
5. Obtain multi-party sign-off from ceremony participants.
6. Publish final artifact set and launch schedule.
7. Start network at declared genesis timestamp.

## Verification Checklist

- Chain ID and network ID verified
- Consensus and economics parameters verified
- Validator list and stakes verified
- Genesis balances verified
- Artifact hash matches published value

## Post-Launch Checks

- All initial validators online
- First finalized blocks observed
- RPC and explorer health verified
- Incident channel active and staffed
