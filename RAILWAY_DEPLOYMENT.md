# 🚀 Deploy to Railway - Quick Guide

## Step 1: Prepare Your Repository

Make sure everything is committed to Git:

```bash
cd /home/mon/quantum-blockchain-Genesis

# Check git status
git status

# Add all files
git add .

# Commit changes
git commit -m "Prepare for Railway deployment with Bitcoin integration"

# Push to GitHub
git push origin main
```

✅ Your code is now on GitHub

---

## Step 2: Install Railway CLI

```bash
# Install Railway (one-time)
npm install -g @railway/cli

# Verify installation
railway --version
```

---

## Step 3: Login to Railway

```bash
# Open browser for login (or paste link)
railway login

# You'll see:
# Go to https://railway.app/dashboard
# 
# ✅ Successfully logged in as [your-email]
```

---

## Step 4: Deploy Your App

```bash
# Navigate to project directory
cd /home/mon/quantum-blockchain-Genesis

# Initialize Railway project
railway init

# When prompted:
# ? Create a new project? (Y/n) → Y
# ? Enter project name → quantum-blockchain-genesis
# ? Select environment → production

# Deploy!
railway up

# Watch deployment progress
railway logs
```

---

## Step 5: Get Your Public URL

```bash
# Display deployment info
railway status

# Show domain
railway domain

# Example output:
# 🌐 Your app is live at:
# https://quantum-blockchain-genesis.railway.app
```

✅ **Your app is now live on the internet!**

---

## 🎯 What's Your URL?

Your app will be available at:
```
https://quantum-blockchain-genesis.railway.app
```

Or a custom URL if you configure it.

---

## 📊 Monitor Your Deployment

### View Live Logs
```bash
railway logs --follow
```

### Check Status
```bash
railway status
```

### View Recent Deployments
```bash
railway deployments
```

### Rollback to Previous Version
```bash
railway rollback
```

---

## 🔧 Update Environment Variables

```bash
# Set variables on Railway
railway variable set NODE_ENV=production
railway variable set LOG_LEVEL=info

# View all variables
railway variable list

# Remove a variable
railway variable delete OLD_VAR
```

---

## 🆕 Deploy Updates

After making changes locally:

```bash
# Commit changes
git add .
git commit -m "Update features"
git push origin main

# Redeploy
railway up

# Or auto-deploy (via GitHub integration in Railway dashboard)
```

---

## 📈 Scale Your App

### Increase Resources
```bash
# In Railway Dashboard:
# 1. Go to Settings
# 2. Instance Type → Select larger instance
# 3. Save
```

### Add Multiple Replicas
```bash
# Edit railway.json:
# "numReplicas": 3
```

---

## 💾 Set Up Database (Optional)

For Bitcoin bridge with real node:

```bash
# Add PostgreSQL
railway add

# Select: PostgreSQL

# Update connection in code
# or use Railway UI
```

---

## 🔐 Security

### Sensitive Variables
```bash
# Store securely in Railway, not in code
railway variable set BITCOIN_RPC_PASSWORD=your_secret_password
```

### Don't commit secrets
```bash
# .env files should be in .gitignore
echo ".env" >> .gitignore
git add .gitignore
git commit -m "Add .env to gitignore"
```

---

## 🎯 Final Dashboard URLs

Once deployed:

| URL | Purpose |
|-----|---------|
| `https://yourapp.railway.app` | Main dashboard |
| `https://yourapp.railway.app/api/blockchain/info` | Blockchain API |
| `https://yourapp.railway.app/token-registry` | Token registry API |

---

## 💬 Need Help?

```bash
# View help
railway help

# Get logs
railway logs -n 100

# Check documentation
open https://docs.railway.app
```

---

## ✅ Deployment Checklist

- [x] Git pushed to GitHub
- [ ] Railway CLI installed
- [ ] Logged into Railway
- [ ] Project initialized
- [ ] App deployed
- [ ] URL accessible
- [ ] Logs showing no errors
- [ ] Environment variables set

---

## 🚀 You're Live!

Your Quantum Blockchain Genesis is now deployed on Railway and accessible from anywhere on the internet!

**Share your URL:**
```
https://quantum-blockchain-genesis.railway.app
```

---

**Next Steps:**
1. Visit your live URL
2. Test the dashboard
3. Add custom domain (optional)
4. Monitor logs and performance
5. Update when needed
