#!/bin/bash

# Quantum Blockchain Genesis - One-Click Launcher
# Starts the dashboard and opens it in the default browser

echo "🚀 Quantum Blockchain Genesis - Dashboard Launcher"
echo "=================================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🌐 Starting web server..."
echo ""

# Create a simple HTTP server script if it doesn't exist
cat > _server.js << 'EOF'
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DASHBOARD_PATH = path.join(__dirname, 'dashboard.html');

const server = http.createServer((req, res) => {
    if (req.url === '/' || req.url === '/dashboard') {
        fs.readFile(DASHBOARD_PATH, (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end('Dashboard not found');
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`✅ Dashboard running at http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop the server');
});
EOF

echo "✅ Dashboard is now running at:"
echo "   http://localhost:3000"
echo ""
echo "🌐 Opening in browser..."
echo ""

# Try to open in default browser
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    xdg-open "http://localhost:3000" 2>/dev/null || echo "📝 Please open http://localhost:3000 in your browser"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    open "http://localhost:3000" 2>/dev/null || echo "📝 Please open http://localhost:3000 in your browser"
else
    echo "📝 Please open http://localhost:3000 in your browser"
fi

# Start the server
node _server.js
