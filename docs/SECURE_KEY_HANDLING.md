# Secure Local Key Handling Guardrails

Status: Locked
Version: 1.0.0
Date: 2026-06-02

## Scope

This document defines minimum production guardrails for handling QTC wallet seed phrases and private keys across web and iOS surfaces.

## Core Rules

- Do not log seed phrases or private keys in server logs, browser console logs, analytics, or crash reports.
- Do not store seed phrases in plain text in LocalStorage, sessionStorage, cookies, or query parameters.
- Do not return secret fields from wallet APIs unless an explicit privileged flag is set and audited.
- Do not transmit secrets over non-TLS channels outside local development.

## Web UI Guardrails

- Prefer in-memory handling only for import workflows.
- Clear secret input fields immediately after successful or failed imports.
- Disable browser autofill on seed and private key fields when possible.
- Add anti-screenshot and privacy warnings in import screens.
- Apply strict Content Security Policy and disable third-party script injection on wallet pages.

## iOS Guardrails

- Store long-lived secrets in iOS Keychain, not in UserDefaults or files.
- Protect key material with device passcode and biometric gating.
- Use Secure Enclave backed keys where feasible.
- Block secrets from iCloud backups unless user-approved and encrypted end-to-end.
- Enforce jailbreak and tamper risk detection policy.

## Backend Guardrails

- Accept only one credential format per import request.
- Validate seed phrases with BIP-39 checks before attempting restore.
- Implement request rate limits on import endpoints.
- Add anomaly monitoring for repeated failed imports.
- Keep wallet import endpoints behind authentication for hosted deployments.

## Release Checklist

1. Secret scanning enabled in CI and pre-commit.
2. No plaintext secrets in fixtures, logs, or docs.
3. Pen-test covers wallet restore and transaction signing flows.
4. Crash reporting redaction rules verified.
5. Security review sign-off recorded for each release.

## Incident Response

- Immediately revoke compromised keys and publish user guidance.
- Rotate infrastructure credentials if secret leakage path is uncertain.
- Ship forced update if client-side secret handling bug is found.
- Publish postmortem and remediation timeline.
