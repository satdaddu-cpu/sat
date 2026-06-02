const { BitcoinNetworkBridge } = require('./BitcoinNetworkBridge');

const bitcoinNetworkBridge = new BitcoinNetworkBridge();

function registerBTCRoutes(app, bridge) {
    app.post('/api/btc/wallet/create', (req, res) => {
        try {
            const wallet = bitcoinNetworkBridge.generateWallet();
            res.json({ success: true, wallet });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    app.post('/api/btc/faucet', async (req, res) => {
        try {
            const { address } = req.body;
            const faucetResult = await bitcoinNetworkBridge.requestTestnetFunds(address);
            res.json({ success: true, faucetResult });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    app.post('/api/btc/send-real', async (req, res) => {
        try {
            const { address, amount } = req.body;
            if (!address || !amount) {
                throw new Error('Missing Bitcoin send address or amount');
            }
            const txId = await bitcoinNetworkBridge.sendBTC(address, amount, { requireReal: true });
            res.json({ success: true, mode: 'real-node-rpc', address, amount, txId });
        } catch (error) {
            res.status(400).json({
                error: error.message,
                help: 'Enable BITCOIN_USE_REAL_NODE=true and configure BITCOIN_RPC_URL, BITCOIN_RPC_USER, BITCOIN_RPC_PASSWORD.'
            });
        }
    });

    app.post('/api/btc/lock-to-quantum', async (req, res) => {
        try {
            const { fromAddress, btcAmount, quantumRecipient } = req.body;
            if (!fromAddress || !btcAmount || !quantumRecipient) {
                throw new Error('Missing required BTC lock parameters');
            }

            // Simulate locking BTC to mint QTC through the Quantum bridge
            const qtcOut = Math.max(0, btcAmount * 10000); // example rate: 1 BTC = 10,000 QTC
            res.json({ success: true, fromAddress, btcAmount, quantumRecipient, qtcOut });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    app.get('/api/btc/address-info/:address', async (req, res) => {
        try {
            const addressInfo = await bridge.getBitcoinAddressInfo(req.params.address);
            res.json(addressInfo);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    app.get('/api/btc/stats', (req, res) => {
        res.json(bridge.getBridgeStats());
    });

    app.get('/api/btc/diagnostics', async (req, res) => {
        try {
            const diagnostics = await bitcoinNetworkBridge.getDiagnostics();
            res.json({
                success: true,
                diagnostics,
                suggestions: diagnostics.rpcConnected
                    ? []
                    : [
                        'Set BITCOIN_USE_REAL_NODE=true to enable real sends.',
                        'Set BITCOIN_RPC_URL, BITCOIN_RPC_USER, and BITCOIN_RPC_PASSWORD.',
                        'Verify your Bitcoin node allows RPC connections from this app.'
                    ]
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
}

module.exports = { registerBTCRoutes };