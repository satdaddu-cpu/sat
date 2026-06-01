#!/usr/bin/env node

/**
 * Token Import Helper
 * Easily import and register custom tokens in the quantum blockchain DeFi protocol
 */

const { QuantumBlockchain } = require('./src/blockchain/QuantumBlockchain');
const { QuantumWallet } = require('./src/wallet/QuantumWallet');
const { QuantumDeFiProtocol } = require('./src/defi/QuantumDeFi');
const readline = require('readline');

class TokenImporter {
    constructor() {
        this.blockchain = new QuantumBlockchain();
        this.defiProtocol = new QuantumDeFiProtocol(this.blockchain);
        this.genesisWallet = new QuantumWallet();
        this.genesisWallet.address = this.blockchain.genesisAddress;
        this.tokens = new Map();
        this.initializeDefaultTokens();
    }

    initializeDefaultTokens() {
        // Initialize with common tokens
        this.tokens.set('QTC', {
            symbol: 'QTC',
            name: 'Quantum Token',
            decimals: 8,
            supply: 1000000,
            address: 'native',
            type: 'native'
        });

        this.tokens.set('USDT', {
            symbol: 'USDT',
            name: 'Tether USD',
            decimals: 6,
            supply: 1000000,
            address: 'token_usdt_quantum',
            type: 'stablecoin'
        });

        this.tokens.set('USDC', {
            symbol: 'USDC',
            name: 'USD Coin',
            decimals: 6,
            supply: 1000000,
            address: 'token_usdc_quantum',
            type: 'stablecoin'
        });

        this.tokens.set('ETH', {
            symbol: 'ETH',
            name: 'Ethereum',
            decimals: 18,
            supply: 100000,
            address: 'token_eth_quantum',
            type: 'bridged',
            originalChain: 'ethereum'
        });

        this.tokens.set('BTC', {
            symbol: 'BTC',
            name: 'Bitcoin',
            decimals: 8,
            supply: 21000,
            address: 'token_btc_quantum',
            type: 'bridged',
            originalChain: 'bitcoin'
        });
    }

    listAvailableTokens() {
        console.log('\n📋 Available Tokens:\n');
        let index = 1;
        this.tokens.forEach((token, symbol) => {
            console.log(`${index}. ${token.symbol} - ${token.name}`);
            console.log(`   Supply: ${token.supply.toLocaleString()}`);
            console.log(`   Type: ${token.type}`);
            console.log(`   Decimals: ${token.decimals}\n`);
            index++;
        });
    }

    addCustomToken(symbol, name, decimals, supply, type = 'custom') {
        if (this.tokens.has(symbol)) {
            console.log(`⚠️  Token ${symbol} already exists!`);
            return false;
        }

        const token = {
            symbol,
            name,
            decimals,
            supply,
            address: `token_${symbol.toLowerCase()}_quantum`,
            type,
            createdAt: new Date().toISOString()
        };

        this.tokens.set(symbol, token);
        console.log(`✅ Token imported: ${symbol}`);
        return token;
    }

    importTokenToWallet(walletAddress, tokenSymbol, amount) {
        if (!this.tokens.has(tokenSymbol)) {
            console.log(`❌ Token ${tokenSymbol} not found!`);
            return false;
        }

        const token = this.tokens.get(tokenSymbol);
        
        // Create import transaction
        const importTx = this.genesisWallet.createTransaction(
            walletAddress,
            amount,
            {
                type: 'token_import',
                token: tokenSymbol,
                tokenAddress: token.address,
                originalAmount: amount
            }
        );

        this.blockchain.addTransaction(importTx);
        this.blockchain.minePendingTransactions(this.blockchain.genesisAddress);

        console.log(`✅ Tokens imported successfully!`);
        console.log(`   Wallet: ${walletAddress}`);
        console.log(`   Token: ${tokenSymbol}`);
        console.log(`   Amount: ${amount}`);
        return true;
    }

    createTokenPair(token1, token2, amount1, amount2, lpAddress) {
        if (!this.tokens.has(token1) || !this.tokens.has(token2)) {
            console.log(`❌ One or both tokens not found!`);
            return false;
        }

        const poolId = this.defiProtocol.createLiquidityPool(
            token1,
            token2,
            amount1,
            amount2,
            lpAddress
        );

        console.log(`✅ Token pair created successfully!`);
        console.log(`   Pool ID: ${poolId.substring(0, 16)}...`);
        console.log(`   Pair: ${token1}/${token2}`);
        console.log(`   Initial Liquidity: ${amount1} ${token1} / ${amount2} ${token2}`);
        return poolId;
    }

    importTokensFromFile(filePath) {
        try {
            const fs = require('fs');
            const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

            console.log(`📂 Importing tokens from file: ${filePath}\n`);

            let importedCount = 0;
            data.tokens.forEach(token => {
                if (this.addCustomToken(token.symbol, token.name, token.decimals, token.supply, token.type)) {
                    importedCount++;
                }
            });

            console.log(`\n✅ Imported ${importedCount} tokens from file`);
            return importedCount;
        } catch (error) {
            console.log(`❌ Error importing from file: ${error.message}`);
            return 0;
        }
    }

    exportTokens(filePath) {
        try {
            const fs = require('fs');
            const tokensArray = Array.from(this.tokens.values());
            const data = { tokens: tokensArray, exportedAt: new Date().toISOString() };

            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
            console.log(`✅ Tokens exported to: ${filePath}`);
            return true;
        } catch (error) {
            console.log(`❌ Error exporting tokens: ${error.message}`);
            return false;
        }
    }

    async interactiveImport() {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

        console.log('\n🔧 Interactive Token Importer\n');

        const choice = await question('What would you like to do?\n1. List available tokens\n2. Add custom token\n3. Import tokens to wallet\n4. Create token pair\n5. Exit\n\nChoice (1-5): ');

        switch (choice.trim()) {
            case '1':
                this.listAvailableTokens();
                break;

            case '2':
                const symbol = await question('\nToken Symbol (e.g., LINK): ');
                const name = await question('Token Name (e.g., Chainlink): ');
                const decimals = await question('Decimals (e.g., 18): ');
                const supply = await question('Supply (e.g., 1000000): ');

                this.addCustomToken(symbol, name, parseInt(decimals), parseInt(supply));
                break;

            case '3':
                this.listAvailableTokens();
                const wallet = await question('\nWallet Address: ');
                const token = await question('Token Symbol: ');
                const amount = await question('Amount: ');

                this.importTokenToWallet(wallet, token, parseInt(amount));
                break;

            case '4':
                this.listAvailableTokens();
                const t1 = await question('\nFirst Token Symbol: ');
                const t2 = await question('Second Token Symbol: ');
                const a1 = await question(`Amount of ${t1}: `);
                const a2 = await question(`Amount of ${t2}: `);
                const lpAddr = await question('LP Address: ');

                this.createTokenPair(t1, t2, parseInt(a1), parseInt(a2), lpAddr);
                break;

            case '5':
                console.log('\n👋 Goodbye!');
                break;

            default:
                console.log('\n❌ Invalid choice');
        }

        rl.close();
    }
}

// Main execution
async function main() {
    const importer = new TokenImporter();

    const args = process.argv.slice(2);

    if (args.length === 0) {
        // Interactive mode
        await importer.interactiveImport();
    } else {
        // Command line mode
        const command = args[0];

        switch (command) {
            case 'list':
                importer.listAvailableTokens();
                break;

            case 'add':
                if (args.length < 5) {
                    console.log('Usage: node token-import.js add <symbol> <name> <decimals> <supply>');
                    process.exit(1);
                }
                importer.addCustomToken(args[1], args[2], parseInt(args[3]), parseInt(args[4]));
                break;

            case 'import':
                if (args.length < 4) {
                    console.log('Usage: node token-import.js import <walletAddress> <tokenSymbol> <amount>');
                    process.exit(1);
                }
                importer.importTokenToWallet(args[1], args[2], parseInt(args[3]));
                break;

            case 'pair':
                if (args.length < 6) {
                    console.log('Usage: node token-import.js pair <token1> <token2> <amount1> <amount2> <lpAddress>');
                    process.exit(1);
                }
                importer.createTokenPair(args[1], args[2], parseInt(args[3]), parseInt(args[4]), args[5]);
                break;

            case 'export':
                if (args.length < 2) {
                    console.log('Usage: node token-import.js export <filePath>');
                    process.exit(1);
                }
                importer.exportTokens(args[1]);
                break;

            case 'importfile':
                if (args.length < 2) {
                    console.log('Usage: node token-import.js importfile <filePath>');
                    process.exit(1);
                }
                importer.importTokensFromFile(args[1]);
                break;

            default:
                console.log(`Unknown command: ${command}`);
                console.log('\nAvailable commands:');
                console.log('  list                              - List available tokens');
                console.log('  add <symbol> <name> <dec> <sup>  - Add custom token');
                console.log('  import <addr> <symbol> <amount>  - Import tokens to wallet');
                console.log('  pair <t1> <t2> <a1> <a2> <addr>  - Create token pair');
                console.log('  export <filePath>                 - Export tokens to file');
                console.log('  importfile <filePath>             - Import tokens from file');
                process.exit(1);
        }
    }
}

main().catch(console.error);
