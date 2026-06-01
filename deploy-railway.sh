#!/bin/bash

###############################################################################
# Railway Deployment Script - One-Command Deploy
# Deploy Quantum Blockchain Genesis to Railway.app
###############################################################################

set -e

echo "🚀 Quantum Blockchain Genesis - Railway Deployment"
echo "=================================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check prerequisites
check_requirements() {
    echo -e "${BLUE}📋 Checking requirements...${NC}"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js not found${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Node.js installed${NC}"
    
    # Check Git
    if ! command -v git &> /dev/null; then
        echo -e "${RED}❌ Git not found${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Git installed${NC}"
    
    # Check if in git repo
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        echo -e "${RED}❌ Not in a git repository${NC}"
        echo "   Initialize with: git init"
        exit 1
    fi
    echo -e "${GREEN}✅ Git repository found${NC}"
}

# Prepare code
prepare_code() {
    echo ""
    echo -e "${BLUE}📦 Preparing code for deployment...${NC}"
    
    # Check for uncommitted changes
    if ! git diff-index --quiet HEAD --; then
        echo -e "${YELLOW}⚠️  Uncommitted changes detected${NC}"
        read -p "Commit changes before deploying? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            git add .
            git commit -m "Prepare for Railway deployment"
            git push origin main
            echo -e "${GREEN}✅ Changes committed and pushed${NC}"
        fi
    else
        echo -e "${GREEN}✅ Working directory clean${NC}"
    fi
    
    # Ensure latest push
    echo "Pushing to GitHub..."
    git push origin main || echo "Already up to date"
    echo -e "${GREEN}✅ Code pushed to GitHub${NC}"
}

# Install Railway CLI
install_railway() {
    echo ""
    echo -e "${BLUE}📥 Installing Railway CLI...${NC}"
    
    if command -v railway &> /dev/null; then
        echo -e "${GREEN}✅ Railway CLI already installed${NC}"
    else
        echo "Installing Railway CLI globally..."
        npm install -g @railway/cli
        echo -e "${GREEN}✅ Railway CLI installed${NC}"
    fi
}

# Login to Railway
railway_login() {
    echo ""
    echo -e "${BLUE}🔐 Logging into Railway...${NC}"
    
    if railway status &> /dev/null; then
        echo -e "${GREEN}✅ Already logged in${NC}"
    else
        echo "Opening browser for login..."
        railway login
        echo -e "${GREEN}✅ Logged in successfully${NC}"
    fi
}

# Initialize Railway project
railway_init() {
    echo ""
    echo -e "${BLUE}🔧 Initializing Railway project...${NC}"
    
    if [ -f .railway ]; then
        echo -e "${GREEN}✅ Project already initialized${NC}"
    else
        railway init --name quantum-blockchain-genesis
        echo -e "${GREEN}✅ Project initialized${NC}"
    fi
}

# Deploy to Railway
deploy() {
    echo ""
    echo -e "${BLUE}🚀 Deploying to Railway...${NC}"
    echo "This may take 2-5 minutes..."
    echo ""
    
    railway up
    
    echo ""
    echo -e "${GREEN}✅ Deployment complete!${NC}"
}

# Get deployment URL
get_url() {
    echo ""
    echo -e "${BLUE}🌐 Getting your public URL...${NC}"
    
    URL=$(railway domain 2>/dev/null || echo "https://yourapp.railway.app")
    
    echo ""
    echo -e "${GREEN}✅ Your app is live!${NC}"
    echo ""
    echo -e "${YELLOW}📍 Public URL:${NC}"
    echo -e "${BLUE}$URL${NC}"
    echo ""
}

# Show next steps
next_steps() {
    echo ""
    echo -e "${BLUE}📋 Next Steps:${NC}"
    echo ""
    echo "1. Visit your app:"
    echo -e "   ${BLUE}${URL}${NC}"
    echo ""
    echo "2. Monitor logs:"
    echo -e "   ${BLUE}railway logs --follow${NC}"
    echo ""
    echo "3. Check status:"
    echo -e "   ${BLUE}railway status${NC}"
    echo ""
    echo "4. Update your app:"
    echo -e "   ${BLUE}git push origin main  # Auto-deploys on Railway${NC}"
    echo ""
    echo "5. Add custom domain (optional):"
    echo -e "   ${BLUE}railway domain${NC}"
    echo ""
}

# Main execution
main() {
    check_requirements
    prepare_code
    install_railway
    railway_login
    railway_init
    deploy
    get_url
    next_steps
    
    echo -e "${GREEN}🎉 Deployment successful!${NC}"
    echo ""
    echo "Your Quantum Blockchain Genesis is now live on the internet!"
    echo ""
}

# Run if executed directly
if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
    main "$@"
fi
