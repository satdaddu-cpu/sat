# iOS Capacitor Quickstart

## Prerequisites

- macOS with Xcode installed
- Node.js 18+
- CocoaPods

## Setup

Run from repository root:

```bash
npm install
npm run mobile:add:ios
npm run mobile:sync
npm run mobile:open:ios
```

## What this uses

- Web assets directory: standalone
- Capacitor config: capacitor.config.json

## Development Notes

- Keep API base URL relative for same-origin deployments.
- For remote API testing on device, set explicit HTTPS API base and CORS policy.
- Do not embed seed phrases in test fixtures for TestFlight builds.

## Before TestFlight

1. Enable ATS-compliant HTTPS endpoints.
2. Validate key handling against docs/SECURE_KEY_HANDLING.md.
3. Verify wallet import and send transaction flows on real devices.
4. Confirm crash analytics redaction for secret-like fields.
