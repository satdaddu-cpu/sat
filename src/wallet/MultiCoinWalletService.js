const crypto = require('crypto');
const { QuantumWallet } = require('./QuantumWallet');

class MultiCoinWalletService {
    constructor() {
        this.wallets = new Map();
    }

    generateBitcoinAddress(publicKey) {
        const digest = crypto.createHash('sha256').update(`btc:${publicKey}`).digest('hex');
        return `bc1q${digest.slice(0, 38)}`;
    }

    generateXrpAddress(publicKey) {
        const digest = crypto.createHash('sha256').update(`xrp:${publicKey}`).digest('hex');
        return `r${digest.slice(0, 33)}`;
    }

    createWalletProfile({ label = null } = {}) {
        const quantumWallet = new QuantumWallet();
        const ethereumAddress = quantumWallet.generateEthereumAddress();
        const bitcoinAddress = this.generateBitcoinAddress(quantumWallet.publicKey);
        const xrpAddress = this.generateXrpAddress(quantumWallet.publicKey);

        const profile = {
            id: `mcw_${crypto.randomUUID()}`,
            label,
            createdAt: new Date().toISOString(),
            wallets: {
                qtc: {
                    address: quantumWallet.address,
                    publicKey: quantumWallet.publicKey
                },
                eth: {
                    address: ethereumAddress,
                    publicKey: quantumWallet.publicKey
                },
                btc: {
                    address: bitcoinAddress
                },
                xrp: {
                    address: xrpAddress
                }
            },
            secrets: {
                seedPhrase: quantumWallet.getSeedPhrase(),
                privateKey: quantumWallet.privateKey
            }
        };

        this.wallets.set(profile.id, profile);

        return {
            profile,
            quantumWallet
        };
    }

    getProfile(id) {
        return this.wallets.get(id) || null;
    }

    getPublicProfile(id) {
        const profile = this.getProfile(id);
        if (!profile) {
            return null;
        }

        return {
            id: profile.id,
            label: profile.label,
            createdAt: profile.createdAt,
            wallets: profile.wallets
        };
    }
}

module.exports = { MultiCoinWalletService };