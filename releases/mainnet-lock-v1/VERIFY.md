# Mainnet Lock Verification

Lock ID: qtc-mainnet-lock-v1
Version: 1.0.0

## Verify Integrity

Run from repository root:

```bash
sha256sum -c releases/mainnet-lock-v1/SHA256SUMS.txt
```

Expected output:

- Every artifact reports OK.
- No missing files.

## Artifact Set

- config/genesis.mainnet.json
- docs/mainnet-launch-spec-v1.md
- docs/tokenomics-and-emissions-v1.md
- SECURITY_MODEL.md
- BRIDGE_SPECIFICATION.md
- VALIDATOR_OPERATIONS.md
- GENESIS_CEREMONY.md
- AUDIT_SCOPE.md

## Lock Rule

Any change to the artifact set requires:

1. New lockId
2. Regenerated SHA256SUMS.txt
3. Updated LOCK_MANIFEST.json
4. Governance approval
