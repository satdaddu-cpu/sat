#!/bin/bash
echo "🚀 Starting Quantum Blockchain Genesis..."
echo "🌐 Server will be available at: http://localhost:8000"
echo "📂 Serving from: standalone/"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""
cd standalone
python3 -m http.server 8000 2>/dev/null || python -m SimpleHTTPServer 8000
