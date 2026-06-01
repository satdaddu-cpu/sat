// eth-routes.js
// Express routes for QTC↔ETH bridge

const { ETHBridge } = require('./ETHBridge');
const { ETHNetworkBridge } = require('./ETHNetworkBridge');

const ethNetworkBridge = new ETHNetworkBridge();

function registerETHRoutes(app, bridge) {
    // Add liquidity
    app.post('/api/eth/add-liquidity', (req, res) => {
        try {
            const { provider, qtcAmount, ethAmount } = req.body;
            bridge.addLiquidity(provider, qtcAmount, ethAmount);
            res.json({ success: true, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Remove liquidity
    app.post('/api/eth/remove-liquidity', (req, res) => {
        try {
            const { provider, qtcAmount, ethAmount } = req.body;
            bridge.removeLiquidity(provider, qtcAmount, ethAmount);
            res.json({ success: true, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Swap QTC for ETH
    app.post('/api/eth/swap-qtc-eth', (req, res) => {
        try {
            const { user, qtcAmount } = req.body;
            const ethOut = bridge.swapQTCforETH(user, qtcAmount);
            res.json({ success: true, ethOut, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Swap ETH for QTC
    app.post('/api/eth/swap-eth-qtc', (req, res) => {
        try {
            const { user, ethAmount } = req.body;
            const qtcOut = bridge.swapETHforQTC(user, ethAmount);
            res.json({ success: true, qtcOut, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Get reserves
    app.get('/api/eth/reserves', (req, res) => {
        res.json(bridge.getReserves());
    });

    // Lock ETH and mint QTC (simulated)
    app.post('/api/eth/lock-to-quantum', (req, res) => {
        try {
            const { fromAddress, ethAmount, quantumRecipient } = req.body;
            const qtcOut = bridge.swapETHforQTC(fromAddress, ethAmount);
            res.json({ success: true, fromAddress, ethAmount, quantumRecipient, qtcOut, reserves: bridge.getReserves() });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Generate a new Ethereum wallet
    app.post('/api/eth/wallet/create', (req, res) => {
        try {
            const wallet = ethNetworkBridge.generateWallet();
            res.json({ success: true, wallet });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Request testnet ETH via faucet
    app.post('/api/eth/faucet', async (req, res) => {
        try {
            const { address } = req.body;
            const faucetResult = await ethNetworkBridge.requestTestnetFunds(address);
            res.json({ success: true, faucetResult });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Get ETH balance for an address
    app.get('/api/eth/balance/:address', async (req, res) => {
        try {
            const balance = await ethNetworkBridge.getBalance(req.params.address);
            res.json({ address: req.params.address, balance });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });

    // Send ETH on the real Ethereum network using a private key
    app.post('/api/eth/send-real', async (req, res) => {
        try {
            const { fromPrivateKey, toAddress, amount, gasPriceGwei, gasLimit } = req.body;
            const result = await ethNetworkBridge.sendETH({
                fromPrivateKey,
                toAddress,
                amount,
                gasPriceGwei,
                gasLimit
            });
            res.json({ success: true, ...result });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    });
}

module.exports = { registerETHRoutes };
