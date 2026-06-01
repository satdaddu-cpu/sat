const DEFAULT_GENESIS_BITCOIN_ADDRESS = '3NyfQ5uvKP7Nn4aQhh2zwuxLKmgCf1dMao';

function getGenesisBitcoinAddress() {
    return process.env.BRIDGE_BITCOIN_ADDRESS || DEFAULT_GENESIS_BITCOIN_ADDRESS;
}

module.exports = {
    DEFAULT_GENESIS_BITCOIN_ADDRESS,
    getGenesisBitcoinAddress
};