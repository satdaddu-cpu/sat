# Railway Deployment Guide

## Quick Setup (5 minutes)

### 1. Create Railway Account
- Go to [railway.app](https://railway.app)
- Sign up with GitHub
- Authorize access to your repos

### 2. Deploy Quantum Blockchain
- Click **"New Project"** → **"Deploy from GitHub"**
- Select **`quantum-blockchain-Genesis`** repo
- Railway auto-detects Node.js and deploys

### 3. Set Environment Variables
In Railway Dashboard:
- Go to **Variables** tab
- Add:
```
NODE_ENV=production
PORT=3000
```

### 4. Get Your URL
- Go to **Deployments** tab
- Find your service URL (e.g., `https://quantum-genesis-api.railway.app`)
- Copy it

### 5. Update iOS Config
Update [capacitor.config.json](capacitor.config.json):
```json
"server": {
  "url": "https://your-railway-url-here",
  "cleartext": false
}
```

Then run:
```bash
npm run mobile:sync
```

### 6. Build iOS
```bash
npm run mobile:open:ios
```

---

## Verify Deployment
Test your Railway backend:
```bash
curl https://your-railway-url-here/api/wallet/create \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{}'
```

Should return a new wallet.

---

## Custom Domain (Optional)
1. Go to Railway Dashboard
2. Service → **Settings** → **Domain**
3. Point your domain to Railway (DNS settings)
4. Update capacitor.config.json with your domain

---

## Troubleshooting
- **Build fails**: Check `npm install` works locally
- **Port issues**: Railway auto-assigns PORT env var
- **API 404**: Ensure service is deployed and healthy in Railway dashboard

