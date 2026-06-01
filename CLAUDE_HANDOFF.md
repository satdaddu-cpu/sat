# Claude Handoff: Deploy Quantum Blockchain Genesis

This document is intended for an assistant or reviewer to deploy the app and configure the public URL.

## Deployment target
- The repo already includes `railway.json` and `Procfile`.
- The app entrypoint is `src/index.js`.
- The `package.json` `start` script is:
  - `node src/index.js`

## Server behavior
- The Express app listens on `process.env.PORT || 3000`.
- It serves static files from `standalone/` first, then `public/`.
- The backend routes are under `/api/*`.

## URL setup
- For local development, use `http://localhost:3000` when the server is running.
- For Railway deployment, the public URL is provided by Railway after deploy.
- The app is ready to accept URLs immediately when `src/index.js` is running and the project has a public endpoint.

## How to deploy on Railway
1. Connect the repository to Railway.
2. Ensure the project uses the existing `railway.json` and `Procfile`.
3. Confirm the start command is `node src/index.js`.
4. Add any required environment variables if using real Bitcoin RPC or external services.
5. Deploy the project.
6. Copy the generated Railway URL and use it as the public app URL.

## Notes for URL usage
- The deployed URL should support both the UI and API routes.
- Example API caller: `https://<railway-url>/api/wallet/create`
- Example browser UI: `https://<railway-url>/`

## If a change is needed
- Update `src/index.js` if a different frontend root is required.
- Update `railway.json` if a custom start command or build environment is needed.
- Use `package.json` scripts if a build step is introduced.
