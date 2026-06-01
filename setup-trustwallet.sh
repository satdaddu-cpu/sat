#!/bin/bash

###############################################################################
# Trust Wallet Setup Script - Add Quantum Blockchain to Trust Wallet
# Makes it easy to configure Trust Wallet for Quantum Genesis tokens
###############################################################################

set -e

echo ""
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                                                                            ║"
echo "║        🦊 Trust Wallet - Quantum Blockchain Integration Setup             ║"
echo "║                                                                            ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

# Detect if local or remote
read -p "🌐 Are you running locally (localhost) or remote/deployed? (local/remote): " location

if [[ "$location" == "remote" || "$location" == "r" ]]; then
    echo ""
    echo "📱 Remote Deployment - Trust Wallet Configuration"
    echo "=================================================="
    echo ""
    read -p "Enter your deployment URL (e.g., https://quantum-blockchain-genesis.railway.app): " DEPLOYMENT_URL
    RPC_URL="$DEPLOYMENT_URL"
    DISPLAY_URL="$DEPLOYMENT_URL"
else
    RPC_URL="http://localhost:3000"
    DISPLAY_URL="http://localhost:3000 (Local)"
fi

# Display Trust Wallet Setup Instructions
echo ""
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                   🦊 TRUST WALLET SETUP INSTRUCTIONS                      ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

echo "📱 STEP 1: Download Trust Wallet"
echo "────────────────────────────────"
echo ""
echo "  1. Download Trust Wallet from:"
echo "     • iOS: https://apps.apple.com/app/trust-wallet"
echo "     • Android: https://play.google.com/store/apps/details?id=com.wallet.crypto.trustapp"
echo ""
echo "  2. Open the app"
echo "  3. Create new wallet or import existing"
echo ""

echo "🔧 STEP 2: Add Quantum Genesis Network"
echo "─────────────────────────────────────"
echo ""
echo "  1. Tap Settings ⚙️ (bottom right)"
echo "  2. Select 'Networks'"
echo "  3. Tap '+' to add new network"
echo "  4. Enter these details:"
echo ""
echo "     📍 Network Name:        Quantum Genesis"
echo "     🔗 RPC URL:             $DISPLAY_URL"
echo "     🔢 Chain ID:            1337"
echo "     💰 Currency Symbol:     QTC"
echo "     📊 Decimals:            18"
echo ""
echo "  5. Tap 'Save' ✅"
echo ""

echo "🔑 STEP 3: Import Quantum Account"
echo "─────────────────────────────────"
echo ""
echo "  Option A: Using Seed Phrase (Recommended)"
echo "  ──────────────────────────────────────────"
echo "    1. In Trust Wallet, tap Settings ⚙️"
echo "    2. Select 'Wallets'"
echo "    3. Tap '+ Import Wallet'"
echo "    4. Select 'Seed Phrase'"
echo "    5. Enter your 12 or 24-word seed phrase"
echo "    6. Select 'Quantum Genesis' network"
echo "    7. Done! ✅"
echo ""
echo "  Option B: Using Private Key"
echo "  ──────────────────────────"
echo "    1. In Trust Wallet, tap Settings ⚙️"
echo "    2. Select 'Wallets'"
echo "    3. Tap '+ Import Wallet'"
echo "    4. Select 'Private Key'"
echo "    5. Paste your private key"
echo "    6. Select 'Quantum Genesis' network"
echo "    7. Done! ✅"
echo ""

echo "💎 STEP 4: Add Quantum Tokens"
echo "────────────────────────────"
echo ""
echo "  1. In Trust Wallet, tap '+' (top right)"
echo "  2. Search for token or 'Custom Token' for manual entry"
echo "  3. Enter token details:"
echo ""
echo "     Network: Quantum Genesis"
echo "     Contract: 0x1000000000000000000000000000000000000000"
echo "     Name: [Token Name]"
echo "     Symbol: [Symbol]"
echo "     Decimals: [Decimals]"
echo ""
echo "  4. Tap 'Save'"
echo "  5. Token now appears in your wallet"
echo ""
echo "  Tokens to add:"
echo "    • QTC    (Native token)"
echo "    • USDT   (Stablecoin)"
echo "    • USDC   (Stablecoin)"
echo "    • DAI    (Stablecoin)"
echo "    • ETH    (Ethereum)"
echo "    • BTC    (Bitcoin)"
echo "    • LINK   (Chainlink)"
echo "    • AAVE   (Aave)"
echo "    • UNI    (Uniswap)"
echo ""

echo ""
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                      🔐 TEST ACCOUNT INFORMATION                          ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

echo "📡 Fetching test accounts from server..."
echo ""

TEST_ACCOUNTS=$(curl -s "$RPC_URL:8545/wallets" 2>/dev/null || echo "Unable to fetch")

if [[ "$TEST_ACCOUNTS" == "Unable to fetch" ]]; then
    echo "⚠️  Could not fetch accounts from server"
    echo "   Make sure servers are running:"
    echo "   • node src/index.js (port 3000)"
    echo "   • node rpc-server.js (port 8545)"
    echo ""
    echo "   Quick test accounts:"
    echo ""
    echo "   Account 1:"
    echo "   • Ethereum: 0xC21D85e212790C24d4C8d17480983324c4D088FE"
    echo "   • Quantum:  qb11d8f6929412511299166d4a0a27e91029a3aee5"
    echo ""
    echo "   Account 2:"
    echo "   • Ethereum: 0xc2aC73aD6Bcf1463d647C153241d54fa84264E59"
    echo "   • Quantum:  qb1ba709d1457e03cd2524bca5db47eb8ebe4250d9"
else
    echo "✅ Available Test Accounts:"
    echo ""
    echo "$TEST_ACCOUNTS" | jq -r '.[] | "  Ethereum: \(.ethereum)\n  Quantum:  \(.quantum)\n"' 2>/dev/null || echo "$TEST_ACCOUNTS"
fi

echo ""
echo "╔════════════════════════════════════════════════════════════════════════════╗"
echo "║                         🎯 KEY FEATURES                                   ║"
echo "╚════════════════════════════════════════════════════════════════════════════╝"
echo ""

echo "✨ Trust Wallet Features:"
echo "   ✅ Multi-chain support (70+ networks)"
echo "   ✅ Built-in DEX for token swaps"
echo "   ✅ Hardware wallet support (Ledger, Trezor)"
echo "   ✅ Non-custodial (you control keys)"
echo "   ✅ Seed phrase recovery"
echo "   ✅ DApp browser"
echo "   ✅ NFT support"
echo "   ✅ Staking rewards"
echo "   ✅ Custom networks"
echo "   ✅ Watch-only accounts"
echo ""

echo "🔒 Security:"
echo "   ✅ Private keys stored locally"
echo "   ✅ Seed phrase backup"
echo "   ✅ PIN protection"
echo "   ✅ Biometric lock (Face ID/Touch ID)"
echo "   ✅ Test network (no real funds)"
echo ""

echo "💱 DeFi Integration:"
echo "   ✅ Swap tokens instantly"
echo "   ✅ Liquidity pools"
echo "   ✅ Bridge tokens between chains"
echo "   ✅ Staking opportunities"
echo "   ✅ Lending protocols"
echo ""

echo "📞 Resources & Support:"
echo "   🔗 Website: https://trustwallet.com"
echo "   📖 Support: https://support.trustwallet.com"
echo "   💬 Discord: https://discord.gg/trustwallet"
echo "   📝 Blog: https://blog.trustwallet.com"
echo ""

# Create configuration JSON for export
echo "┌────────────────────────────────────────────────────────────────────────────┐"
echo "│                          📋 NETWORK CONFIGURATION                          │"
echo "└────────────────────────────────────────────────────────────────────────────┘"
echo ""

CONFIG_JSON=$(cat <<EOF
{
  "network": {
    "name": "Quantum Genesis",
    "rpcUrl": "$RPC_URL",
    "chainId": "1337",
    "currencySymbol": "QTC",
    "currencyDecimals": "18",
    "blockExplorer": ""
  },
  "tokens": [
    {
      "symbol": "QTC",
      "name": "Quantum Token",
      "decimals": 18,
      "contract": "0x1000000000000000000000000000000000000000"
    },
    {
      "symbol": "USDT",
      "name": "Tether USD",
      "decimals": 6,
      "contract": "0x1111111111111111111111111111111111111111"
    },
    {
      "symbol": "USDC",
      "name": "USD Coin",
      "decimals": 6,
      "contract": "0x1112111211121112111211121112111211121112"
    }
  ],
  "testAccounts": [
    {
      "ethereum": "0xC21D85e212790C24d4C8d17480983324c4D088FE",
      "quantum": "qb11d8f6929412511299166d4a0a27e91029a3aee5"
    }
  ]
}
EOF
)

echo "📋 Configuration (copy this):"
echo ""
echo "$CONFIG_JSON" | jq '.'
echo ""

# Save to file for easy access
echo "$CONFIG_JSON" > quantum-trustwallet-config.json
echo "✅ Config saved to: quantum-trustwallet-config.json"
echo ""

# Verification
echo "┌────────────────────────────────────────────────────────────────────────────┐"
echo "│                        🔍 VERIFY YOUR SETUP                               │"
echo "└────────────────────────────────────────────────────────────────────────────┘"
echo ""

echo "Testing connection to Quantum Genesis..."
echo ""

# Test servers
HEALTH=$(curl -s "$RPC_URL:8545/health" 2>/dev/null)

if [[ ! -z "$HEALTH" ]]; then
    echo "✅ RPC Server: Responding"
    CHAIN_NAME=$(echo "$HEALTH" | jq -r '.chainName' 2>/dev/null)
    CHAIN_ID=$(echo "$HEALTH" | jq -r '.chainId' 2>/dev/null)
    echo "   Chain: $CHAIN_NAME"
    echo "   Chain ID: $CHAIN_ID"
else
    echo "⚠️  RPC Server: Not responding"
    echo "   Start it with: node rpc-server.js"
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
echo "   1. Download Trust Wallet (iOS or Android)"
echo "   2. Create or import your wallet"
echo "   3. Follow the setup instructions above"
echo "   4. Add Quantum Genesis network"
echo "   5. Import your account"
echo "   6. Add Quantum tokens"
echo "   7. Start trading! 🚀"
echo ""

echo "📚 Documentation:"
echo "   • Full Guide: TRUSTWALLET_INTEGRATION.md"
echo "   • Token List: quantum-token-list.json"
echo "   • Config File: quantum-trustwallet-config.json"
echo "   • Dashboard: $DISPLAY_URL"
echo ""

echo "💡 Comparison with Other Wallets:"
echo "   • ZenGo: Non-custodial, mobile-only"
echo "   • MetaMask: Desktop browser extension"
echo "   • Trust Wallet: Multi-chain, built-in DEX (THIS)"
echo ""

echo "💬 Need Help?"
echo "   • Check TRUSTWALLET_INTEGRATION.md"
echo "   • Visit https://support.trustwallet.com"
echo "   • Join https://discord.gg/trustwallet"
echo "   • See ZENGO_INTEGRATION.md or METAMASK_GUIDE.md for similar setups"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Happy trading with Trust Wallet & Quantum Blockchain Genesis! 🎉"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
