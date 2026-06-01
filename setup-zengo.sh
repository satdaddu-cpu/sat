#!/bin/bash

###############################################################################
# ZenGo Wallet Setup Script - Add Quantum Blockchain to ZenGo
# Makes it easy to configure ZenGo for Quantum Genesis tokens
###############################################################################

set -e

echo ""
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                                                                            ║"
echo "║          🔐 ZenGo Wallet - Quantum Blockchain Integration Setup           ║"
echo "║                                                                            ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

# Detect if local or remote
read -p "🌐 Are you running locally (localhost) or remote/deployed? (local/remote): " location

if [[ "$location" == "remote" || "$location" == "r" ]]; then
    echo ""
    echo "📱 Remote Deployment - ZenGo Configuration"
    echo "==========================================="
    echo ""
    read -p "Enter your deployment URL (e.g., https://quantum-blockchain-genesis.railway.app): " DEPLOYMENT_URL
    RPC_URL="$DEPLOYMENT_URL"
    DISPLAY_URL="$DEPLOYMENT_URL"
else
    RPC_URL="http://localhost:3000"
    DISPLAY_URL="http://localhost:3000 (Local)"
fi

# Display ZenGo Setup Instructions
echo ""
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                    📱 ZENGO WALLET SETUP INSTRUCTIONS                     ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

echo "🔧 STEP 1: Add Quantum Genesis Network"
echo "────────────────────────────────────────"
echo ""
echo "  1. Open ZenGo app on your phone"
echo "  2. Go to Settings ⚙️"
echo "  3. Select 'Networks' or 'Add Custom Network'"
echo "  4. Tap '+ Add Network'"
echo "  5. Enter these details:"
echo ""
echo "     📍 Network Name:        Quantum Genesis"
echo "     🔗 RPC URL:             $DISPLAY_URL"
echo "     🔢 Chain ID:            1337"
echo "     💰 Currency Symbol:     QTC"
echo "     📊 Decimals:            18"
echo ""
echo "  6. Tap 'Save' ✅"
echo ""

echo "🔑 STEP 2: Import Quantum Account"
echo "────────────────────────────────────"
echo ""
echo "  Option A: Using Seed Phrase (Recommended)"
echo "  ─────────────────────────────────────────"
echo "    1. In ZenGo, tap '+ Add Account'"
echo "    2. Select 'Import Wallet'"
echo "    3. Choose 'Seed Phrase'"
echo "    4. Enter your 12 or 24-word seed phrase"
echo "    5. Select 'Quantum Genesis' network"
echo "    6. Done! ✅"
echo ""
echo "  Option B: Using Private Key"
echo "  ───────────────────────────"
echo "    1. In ZenGo, tap '+ Add Account'"
echo "    2. Select 'Import Wallet'"
echo "    3. Choose 'Private Key'"
echo "    4. Paste your private key"
echo "    5. Select 'Quantum Genesis' network"
echo "    6. Done! ✅"
echo ""

echo "💎 STEP 3: Add Quantum Tokens"
echo "──────────────────────────────"
echo ""
echo "  1. In ZenGo, tap '+ Add Token' or 'Import Token'"
echo "  2. Search for token symbols or enter contract address"
echo "  3. Select token and tap 'Add'"
echo "  4. Repeat for each token you want to add"
echo ""
echo "  Available tokens:"
echo "    • QTC   (Native Quantum token)"
echo "    • USDT  (Stablecoin)"
echo "    • USDC  (Stablecoin)"
echo "    • DAI   (Stablecoin)"
echo "    • ETH   (Ethereum)"
echo "    • BTC   (Bitcoin)"
echo "    • LINK  (Chainlink)"
echo "    • AAVE  (Aave)"
echo ""

echo ""
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                      🔐 TEST ACCOUNT INFORMATION                          ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

# Get test accounts from server
echo "📡 Fetching test accounts from server..."
echo ""

TEST_ACCOUNTS=$(curl -s "$RPC_URL:8545/wallets" 2>/dev/null || echo "Unable to fetch")

if [[ "$TEST_ACCOUNTS" == "Unable to fetch" ]]; then
    echo "⚠️  Could not fetch accounts from server"
    echo "   Make sure RPC server is running: node rpc-server.js"
    echo ""
    echo "   Quick test accounts:"
    echo "   • 0xC21D85e212790C24d4C8d17480983324c4D088FE"
    echo "   • 0xc2aC73aD6Bcf1463d647C153241d54fa84264E59"
else
    echo "✅ Available Test Accounts:"
    echo ""
    echo "$TEST_ACCOUNTS" | jq -r '.[] | "  Ethereum: \(.ethereum)\n  Quantum:  \(.quantum)\n"' 2>/dev/null || echo "$TEST_ACCOUNTS"
fi

echo ""
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                         💡 QUICK REFERENCE                                ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

echo "🎯 What You Can Do:"
echo "   ✅ Send/receive QTC tokens"
echo "   ✅ View token balances"
echo "   ✅ Swap tokens using DeFi"
echo "   ✅ Bridge Bitcoin to Quantum"
echo "   ✅ Manage multiple accounts"
echo "   ✅ Hardware wallet support (Ledger/Trezor)"
echo ""

echo "🔒 Security:"
echo "   ✅ Non-custodial (you control keys)"
echo "   ✅ Seed phrase recoverable"
echo "   ✅ Private keys never shared"
echo "   ✅ Test network (no real funds)"
echo ""

echo "📞 Helpful Links:"
echo "   🔗 ZenGo: https://zengo.com"
echo "   📖 Full Guide: See ZENGO_INTEGRATION.md"
echo "   💬 Support: https://zengo.zendesk.com"
echo ""

# Create QR code for easy sharing (optional)
echo "┌────────────────────────────────────────────────────────────────────────────┐"
echo "│                          📱 SHARE SETUP INFO                              │"
echo "└────────────────────────────────────────────────────────────────────────────┘"
echo ""

# Create configuration JSON for export
CONFIG_JSON=$(cat <<EOF
{
  "networkName": "Quantum Genesis",
  "rpcUrl": "$RPC_URL",
  "chainId": "1337",
  "currencySymbol": "QTC",
  "decimals": "18",
  "type": "zengo-config"
}
EOF
)

echo "📋 Configuration (copy this):"
echo ""
echo "$CONFIG_JSON" | jq '.'
echo ""

# Save to file for easy access
echo "$CONFIG_JSON" > quantum-zengo-config.json
echo "✅ Config saved to: quantum-zengo-config.json"
echo ""

# Additional verification
echo "┌────────────────────────────────────────────────────────────────────────────┐"
echo "│                        🔍 VERIFY YOUR SETUP                               │"
echo "└────────────────────────────────────────────────────────────────────────────┘"
echo ""

echo "Testing connection to Quantum Genesis..."
echo ""

# Test local server
HEALTH=$(curl -s "$RPC_URL:8545/health" 2>/dev/null)

if [[ ! -z "$HEALTH" ]]; then
    echo "✅ RPC Server: Responding"
    CHAIN_NAME=$(echo "$HEALTH" | jq -r '.chainName' 2>/dev/null)
    CHAIN_ID=$(echo "$HEALTH" | jq -r '.chainId' 2>/dev/null)
    echo "   Chain: $CHAIN_NAME"
    echo "   Chain ID: $CHAIN_ID"
else
    echo "⚠️  RPC Server: Not responding"
    echo "   Make sure servers are running:"
    echo "   • node src/index.js (port 3000)"
    echo "   • node rpc-server.js (port 8545)"
fi

echo ""
echo "✅ Dashboard API: $(curl -s "$RPC_URL/api/blockchain/info" >/dev/null 2>&1 && echo 'Responding ✅' || echo 'Not responding ⚠️')"
echo ""

# Final instructions
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                       🚀 YOU'RE ALL SET!                                  ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

echo "📱 Next Steps:"
echo "   1. Open ZenGo on your phone"
echo "   2. Follow the setup instructions above"
echo "   3. Add Quantum Genesis network"
echo "   4. Import your account"
echo "   5. Add QTC and other tokens"
echo "   6. Start using! 🎉"
echo ""

echo "📚 Resources:"
echo "   • Full Guide: ZENGO_INTEGRATION.md"
echo "   • Token List: quantum-token-list.json"
echo "   • Config File: quantum-zengo-config.json"
echo "   • Dashboard: $RPC_URL"
echo ""

echo "💬 Need Help?"
echo "   • Check ZENGO_INTEGRATION.md for troubleshooting"
echo "   • Visit https://zengo.zendesk.com for ZenGo support"
echo "   • Review METAMASK_GUIDE.md (similar setup)"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Happy trading with Quantum Blockchain Genesis! 🚀"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
