#!/usr/bin/env node

/**
 * Token Registry Manager
 * Manage and query the token registry for the Quantum Blockchain Genesis
 */

const fs = require('fs');
const path = require('path');

class TokenRegistryManager {
    constructor() {
        this.registryPath = path.join(__dirname, 'token-registry.json');
        this.registry = null;
        this.loadRegistry();
    }

    loadRegistry() {
        try {
            const data = fs.readFileSync(this.registryPath, 'utf8');
            this.registry = JSON.parse(data);
            console.log(`✅ Loaded ${this.registry.tokens.length} tokens from registry`);
        } catch (error) {
            console.error('❌ Failed to load registry:', error.message);
            process.exit(1);
        }
    }

    /**
     * Get token by symbol
     */
    getToken(symbol) {
        return this.registry.tokens.find(t => t.symbol === symbol.toUpperCase());
    }

    /**
     * Get all tokens
     */
    getAllTokens() {
        return this.registry.tokens;
    }

    /**
     * Get tokens by tag
     */
    getTokensByTag(tag) {
        return this.registry.tokens.filter(t => t.tags && t.tags.includes(tag));
    }

    /**
     * Get tokens by chain
     */
    getTokensByChain(chainId) {
        return this.registry.tokens.filter(t => t.chainId === chainId);
    }

    /**
     * Get network by chainId
     */
    getNetwork(chainId) {
        return this.registry.networks[chainId];
    }

    /**
     * Get all networks
     */
    getAllNetworks() {
        return this.registry.networks;
    }

    /**
     * List all tokens with info
     */
    listTokens(verbose = false) {
        console.log('\n📋 Token Registry:\n');
        console.log('Symbol  | Name                    | Decimals | ChainID | Tags');
        console.log('--------|-------------------------|----------|---------|------------------');

        this.registry.tokens.forEach(token => {
            const tags = token.tags ? token.tags.join(', ') : '';
            const name = token.name.padEnd(23);
            console.log(
                `${token.symbol.padEnd(7)}| ${name} | ${String(token.decimals).padEnd(8)} | ${String(token.chainId).padEnd(7)} | ${tags}`
            );

            if (verbose) {
                console.log(`  └─ Description: ${token.description}`);
                console.log(`  └─ Logo: ${token.logo}`);
                console.log(`  └─ CoinGecko: ${token.coingeckoId || 'N/A'}`);
            }
        });
        console.log('');
    }

    /**
     * List all networks
     */
    listNetworks() {
        console.log('\n🌐 Networks:\n');
        Object.entries(this.registry.networks).forEach(([chainId, network]) => {
            console.log(`Chain ID: ${chainId}`);
            console.log(`  Name: ${network.name}`);
            console.log(`  Symbol: ${network.symbol}`);
            if (network.blockExplorer) console.log(`  Explorer: ${network.blockExplorer}`);
            if (network.rpcUrl) console.log(`  RPC: ${network.rpcUrl}`);
            console.log('');
        });
    }

    /**
     * Add new token
     */
    addToken(token) {
        if (!token.symbol || !token.name || token.decimals === undefined) {
            console.error('❌ Token must have: symbol, name, decimals');
            return false;
        }

        // Check for duplicates
        if (this.getToken(token.symbol)) {
            console.error(`❌ Token ${token.symbol} already exists`);
            return false;
        }

        // Add defaults
        token.chainId = token.chainId || 1;
        token.logo = token.logo || '🪙';
        token.tags = token.tags || [];
        token.official = token.official !== false;

        this.registry.tokens.push(token);
        this.saveRegistry();
        console.log(`✅ Added token: ${token.symbol}`);
        return true;
    }

    /**
     * Remove token by symbol
     */
    removeToken(symbol) {
        const index = this.registry.tokens.findIndex(t => t.symbol === symbol.toUpperCase());
        if (index === -1) {
            console.error(`❌ Token ${symbol} not found`);
            return false;
        }

        const removed = this.registry.tokens.splice(index, 1)[0];
        this.saveRegistry();
        console.log(`✅ Removed token: ${removed.symbol}`);
        return true;
    }

    /**
     * Update token
     */
    updateToken(symbol, updates) {
        const token = this.getToken(symbol);
        if (!token) {
            console.error(`❌ Token ${symbol} not found`);
            return false;
        }

        Object.assign(token, updates);
        this.saveRegistry();
        console.log(`✅ Updated token: ${symbol}`);
        return true;
    }

    /**
     * Export tokens as CSV
     */
    exportCSV(filename = 'tokens.csv') {
        const csv = [
            'Symbol,Name,Decimals,Chain,Description,Tags',
            ...this.registry.tokens.map(t =>
                `"${t.symbol}","${t.name}",${t.decimals},${t.chainId},"${t.description}","${t.tags.join(', ')}"`
            )
        ].join('\n');

        fs.writeFileSync(filename, csv);
        console.log(`✅ Exported tokens to ${filename}`);
    }

    /**
     * Export tokens as JSON
     */
    exportJSON(filename = 'tokens.json') {
        const tokens = this.registry.tokens.map(({ symbol, name, decimals, chainId, logo, description }) => ({
            symbol,
            name,
            decimals,
            chainId,
            logo,
            description
        }));

        fs.writeFileSync(filename, JSON.stringify(tokens, null, 2));
        console.log(`✅ Exported tokens to ${filename}`);
    }

    /**
     * Get statistics
     */
    getStats() {
        const stats = {
            totalTokens: this.registry.tokens.length,
            officialTokens: this.registry.tokens.filter(t => t.official).length,
            totalNetworks: Object.keys(this.registry.networks).length,
            tokensByChain: {},
            tokensByTag: {}
        };

        // Count by chain
        this.registry.tokens.forEach(t => {
            stats.tokensByChain[t.chainId] = (stats.tokensByChain[t.chainId] || 0) + 1;
        });

        // Count by tag
        this.registry.tokens.forEach(t => {
            t.tags?.forEach(tag => {
                stats.tokensByTag[tag] = (stats.tokensByTag[tag] || 0) + 1;
            });
        });

        return stats;
    }

    /**
     * Display statistics
     */
    showStats() {
        const stats = this.getStats();
        console.log('\n📊 Registry Statistics:\n');
        console.log(`Total Tokens: ${stats.totalTokens}`);
        console.log(`Official Tokens: ${stats.officialTokens}`);
        console.log(`Total Networks: ${stats.totalNetworks}`);
        console.log('\nTokens per Chain:');
        Object.entries(stats.tokensByChain).forEach(([chain, count]) => {
            console.log(`  Chain ${chain}: ${count} tokens`);
        });
        console.log('\nTokens per Tag:');
        Object.entries(stats.tokensByTag).forEach(([tag, count]) => {
            console.log(`  ${tag}: ${count} tokens`);
        });
    }

    /**
     * Save registry to file
     */
    saveRegistry() {
        const updated = {
            ...this.registry,
            metadata: {
                ...this.registry.metadata,
                lastUpdated: new Date().toISOString(),
                totalTokens: this.registry.tokens.length
            }
        };

        fs.writeFileSync(this.registryPath, JSON.stringify(updated, null, 2));
    }

    /**
     * Validate registry integrity
     */
    validate() {
        console.log('\n✓ Validating registry...\n');
        let errors = 0;

        // Check required fields
        this.registry.tokens.forEach((token, idx) => {
            if (!token.symbol) { console.error(`Token ${idx}: Missing symbol`); errors++; }
            if (!token.name) { console.error(`Token ${idx}: Missing name`); errors++; }
            if (token.decimals === undefined) { console.error(`Token ${idx}: Missing decimals`); errors++; }
            if (token.chainId === undefined) { console.error(`Token ${idx}: Missing chainId`); errors++; }
        });

        // Check duplicates
        const symbols = this.registry.tokens.map(t => t.symbol);
        const duplicates = symbols.filter((s, idx) => symbols.indexOf(s) !== idx);
        duplicates.forEach(dup => {
            console.error(`Duplicate symbol: ${dup}`);
            errors++;
        });

        if (errors === 0) {
            console.log('✅ Registry is valid!\n');
        } else {
            console.log(`❌ Found ${errors} error(s)\n`);
        }

        return errors === 0;
    }
}

// CLI Interface
if (require.main === module) {
    const manager = new TokenRegistryManager();
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.log(`
🪙 Token Registry Manager
  
Usage:
  node token-registry-manager.js list              # List all tokens
  node token-registry-manager.js list -v           # List with details
  node token-registry-manager.js networks          # List all networks
  node token-registry-manager.js stats             # Show statistics
  node token-registry-manager.js get <symbol>      # Get token info
  node token-registry-manager.js validate          # Validate registry
  node token-registry-manager.js export csv        # Export as CSV
  node token-registry-manager.js export json       # Export as JSON

Examples:
  node token-registry-manager.js get QTC
  node token-registry-manager.js list
  node token-registry-manager.js stats
        `);
        return;
    }

    const cmd = args[0];
    const arg = args[1];

    switch (cmd) {
        case 'list':
            manager.listTokens(arg === '-v');
            break;
        case 'networks':
            manager.listNetworks();
            break;
        case 'get':
            if (!arg) { console.error('❌ Please specify a token symbol'); return; }
            const token = manager.getToken(arg);
            if (!token) { console.error(`❌ Token ${arg} not found`); return; }
            console.log('\n🪙 Token Info:\n', JSON.stringify(token, null, 2));
            break;
        case 'stats':
            manager.showStats();
            break;
        case 'validate':
            manager.validate();
            break;
        case 'export':
            if (arg === 'csv') {
                manager.exportCSV();
            } else if (arg === 'json') {
                manager.exportJSON();
            } else {
                console.error('❌ Use: export csv | export json');
            }
            break;
        default:
            console.error(`❌ Unknown command: ${cmd}`);
    }
}

module.exports = TokenRegistryManager;
