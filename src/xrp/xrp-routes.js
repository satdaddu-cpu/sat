// xrp-routes.js
// Express routes for QTC↔XRP bridge

const { XRPBridge } = require('./XRPBridge');
const { XRPNetworkBridge } = require('./XRPNetworkBridge');

const xrpNetworkBridge = new XRPNetworkBridge();

function registerXRPRoutes(app, bridge) {
    // Add liquidity
    app.post('/api/xrp/add-liquidity', (req, res) => {
        try {
            const { provider, qtcAmount, xrpAmount } = req.body;
            bridge.addLiquidity(provider, qtcAmount, xrpAmount);
            res.json({ success: true, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Remove liquidity
    app.post('/api/xrp/remove-liquidity', (req, res) => {
        try {
            const { provider, qtcAmount, xrpAmount } = req.body;
            bridge.removeLiquidity(provider, qtcAmount, xrpAmount);
            res.json({ success: true, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Swap QTC for XRP
    app.post('/api/xrp/swap-qtc-xrp', (req, res) => {
        try {
            const { user, qtcAmount } = req.body;
            const xrpOut = bridge.swapQTCforXRP(user, qtcAmount);
            res.json({ success: true, xrpOut, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Swap XRP for QTC
    app.post('/api/xrp/swap-xrp-qtc', (req, res) => {
        try {
            const { user, xrpAmount } = req.body;
            const qtcOut = bridge.swapXRPforQTC(user, xrpAmount);
            res.json({ success: true, qtcOut, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Get reserves
    app.get('/api/xrp/reserves', (req, res) => {
        res.json(bridge.getReserves());
    });

    // Get XRP balance for a user/address
    app.get('/api/xrp/balance/:address', (req, res) => {
        try {
            const balance = bridge.getXRPBalance(req.params.address);
            res.json({ address: req.params.address, balance });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Send XRP from a simulated XRP wallet to another address
    app.post('/api/xrp/send', (req, res) => {
        try {
            const { from, to, xrpAmount } = req.body;
            const result = bridge.transferXRP(from, to, xrpAmount);
            res.json({ success: true, from, to, xrpAmount, balances: result });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Swap QTC to XRP and deliver the output to an external XRP address
    app.post('/api/xrp/swap-and-send', (req, res) => {
        try {
            const { from, to, qtcAmount } = req.body;
            const xrpOut = bridge.swapQTCforXRP(from, qtcAmount);
            const newBalance = bridge.mintXRP(to, xrpOut);
            res.json({ success: true, from, to, qtcAmount, xrpOut, balance: newBalance, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Lock XRP and mint QTC (simulated)
    app.post('/api/xrp/lock-to-quantum', (req, res) => {
        try {
            const { fromAddress, xrpAmount, quantumRecipient } = req.body;
            const qtcOut = bridge.swapXRPforQTC(fromAddress, xrpAmount);
            res.json({ success: true, fromAddress, xrpAmount, quantumRecipient, qtcOut, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Generate a new XRP wallet for use with the XRP Ledger
    app.post('/api/xrp/wallet/create', (req, res) => {
        try {
            const wallet = xrpNetworkBridge.generateWallet();
            res.json({ success: true, wallet });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Request testnet XRP from the configured faucet for a given address
    app.post('/api/xrp/faucet', async (req, res) => {
        try {
            const { address } = req.body;
            const faucetResult = await xrpNetworkBridge.requestTestnetFunds(address);
            res.json({ success: true, faucetResult });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Send XRP on the real XRP Ledger using a secret key
    app.post('/api/xrp/send-real', async (req, res) => {
        try {
            const { fromAddress, fromSecret, toAddress, amount, memo } = req.body;
            const result = await xrpNetworkBridge.sendXRP({
                fromAddress,
                fromSecret,
                toAddress,
                amount,
                memo
            });
            res.json({ success: true, ...result });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });
}

module.exports = { registerXRPRoutes };
