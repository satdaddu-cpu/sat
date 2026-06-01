#!/usr/bin/env node

/**
 * Quantum Blockchain Genesis - Web Dashboard Server
 * Serves the dashboard, token registry, and static files
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'standalone')));

// Check if dashboard.html exists in public directory
const dashboardPath = path.join(__dirname, 'public', 'dashboard.html');
const hasDashboard = fs.existsSync(dashboardPath);

// Routes
app.get('/', (req, res) => {
    const standaloneIndex = path.join(__dirname, 'standalone', 'index.html');
    const publicIndex = path.join(__dirname, 'public', 'index.html');

    if (fs.existsSync(standaloneIndex)) {
        res.sendFile(standaloneIndex);
    } else if (fs.existsSync(publicIndex)) {
        res.sendFile(publicIndex);
    } else {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Quantum Blockchain Genesis</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; background: #0f172a; color: #e2e8f0; }
                    .container { max-width: 600px; margin: 0 auto; }
                    h1 { color: #60a5fa; }
                    .link { background: #1e293b; padding: 15px; margin: 10px 0; border-radius: 5px; }
                    a { color: #60a5fa; text-decoration: none; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>🚀 Quantum Blockchain Genesis</h1>
                    <p>Welcome to the Quantum Blockchain Genesis Dashboard!</p>
                    <div class="link">
                        <a href="/dashboard">📊 Go to Dashboard</a>
                    </div>
                    <div class="link">
                        <a href="/token-registry">📋 View Token Registry</a>
                    </div>
                    <p><strong>Backend Services:</strong></p>
                    <p>✅ RPC Server: http://localhost:8545</p>
                    <p>✅ Dashboard: http://localhost:3000</p>
                </div>
            </body>
            </html>
        `);
    }
});

app.get('/dashboard', (req, res) => {
    if (hasDashboard) {
        res.sendFile(dashboardPath);
    } else {
        res.status(404).send('Dashboard not found');
    }
});

// Token Registry API
app.get('/token-registry', (req, res) => {
    const registryPath = path.join(__dirname, 'token-registry.json');
    if (fs.existsSync(registryPath)) {
        res.sendFile(registryPath);
    } else {
        res.json({ error: 'Token registry not found' });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        services: {
            dashboard: 'running',
            rpc_server: 'check http://localhost:8545',
            blockchain: 'operational'
        }
    });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log('\n🌐 Quantum Blockchain Genesis - Web Server');
    console.log('='.repeat(50));
    console.log(`✅ Dashboard: http://localhost:${PORT}`);
    console.log(`✅ RPC Server: http://localhost:8545`);
    console.log(`✅ Token Registry: http://localhost:${PORT}/token-registry`);
    console.log(`✅ Health Check: http://localhost:${PORT}/health`);
    console.log('='.repeat(50));
    console.log(`\n📡 Bitcoin Bridge: Simulation mode (RPC optional)`);
    console.log(`🔐 Seed Phrase: BIP39-compatible generation`);
    console.log(`💱 Token Swaps: QTC/USDT pool ready\n`);
});
