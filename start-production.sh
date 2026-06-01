#!/bin/bash

###############################################################################
# Quantum Blockchain Genesis - Production Setup
# Enables real Bitcoin node integration for production environment
###############################################################################

set -e

echo "🚀 Quantum Blockchain Genesis - Production Setup"
echo "==============================================="
echo ""

# Check if Bitcoin is installed and running
check_bitcoin() {
    echo "🔍 Checking Bitcoin node status..."
    
    if ! command -v bitcoin-cli &> /dev/null; then
        echo "❌ Bitcoin CLI not found. Install Bitcoin Core:"
        echo "   • Linux: apt-get install bitcoin"
        echo "   • macOS: brew install bitcoin"
        echo "   • Manual: https://bitcoin.org/en/download"
        exit 1
    fi
    
    # Try to connect to Bitcoin node
    if bitcoin-cli -getinfo &> /dev/null; then
        echo "✅ Bitcoin node is running"
        return 0
    else
        echo "❌ Bitcoin node is not running"
        echo "Start Bitcoin with: bitcoind -server -mainnet"
        return 1
    fi
}

# Load production environment
load_env() {
    echo "📋 Loading production environment..."
    export NODE_ENV=production
    
    if [ -f .env.production ]; then
        set -a
        source .env.production
        set +a
        echo "✅ Production config loaded"
    else
        echo "⚠️  .env.production not found"
        exit 1
    fi
}

# Test Bitcoin RPC connection
test_rpc() {
    echo "🔌 Testing Bitcoin RPC connection..."
    
    if ! command -v curl &> /dev/null; then
        echo "⚠️  curl not found, skipping RPC test"
        return
    fi
    
    RPC_AUTH="${BITCOIN_RPC_USER}:${BITCOIN_RPC_PASSWORD}"
    RPC_URL="${BITCOIN_RPC_URL}"
    
    if curl -s -u "$RPC_AUTH" -d '{"jsonrpc":"1.0","id":"test","method":"getblockchaininfo","params":[]}' -H "content-type: application/json" "$RPC_URL" &> /dev/null; then
        echo "✅ Bitcoin RPC connection successful"
    else
        echo "⚠️  Bitcoin RPC connection failed"
        echo "   Verify credentials in .env.production"
    fi
}

# Install dependencies
install_deps() {
    echo "📦 Installing dependencies..."
    npm install --production &> /dev/null
    echo "✅ Dependencies installed"
}

# Start services
start_services() {
    echo ""
    echo "🌐 Starting services..."
    echo "========================"
    echo ""
    
    # Start API server
    echo "🚀 Starting API server (port $PORT)..."
    node src/index.js &
    API_PID=$!
    
    sleep 2
    
    # Start RPC server
    echo "🚀 Starting RPC server (port $RPC_PORT)..."
    node rpc-server.js &
    RPC_PID=$!
    
    sleep 2
    
    echo ""
    echo "✅ Services started"
    echo ""
    echo "📊 Dashboard:  http://localhost:$PORT"
    echo "🔌 RPC Server: http://localhost:$RPC_PORT"
    echo "⛓️  Blockchain: Bitcoin $BITCOIN_NETWORK"
    echo ""
}

# Main execution
main() {
    load_env
    
    if check_bitcoin; then
        test_rpc
    fi
    
    install_deps
    start_services
    
    echo "🎉 Production environment ready!"
    echo ""
    echo "⚠️  Important URLs:"
    echo "   • API:       http://localhost:${PORT}/api"
    echo "   • Dashboard: http://localhost:${PORT}"
    echo "   • RPC:       http://localhost:${RPC_PORT}"
    echo ""
    echo "📝 Logs:"
    echo "   • API Server: logs/api.log"
    echo "   • RPC Server: logs/rpc.log"
    echo ""
    
    # Keep script running
    wait
}

main "$@"
