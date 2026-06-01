#!/usr/bin/env node

/**
 * MetaMask Connection Guide for Quantum Blockchain Genesis
 * Step-by-step setup and testing
 */

const axios = require('axios');

const RPC_URL = 'http://localhost:8545';

async function testMetaMaskConnection() {
    console.log('\n🦊 MetaMask Connection Test\n');
    console.log('=' .repeat(70) + '\n');

    try {
        // Test 1: Network version
        console.log('1️⃣  Testing RPC Connection...\n');
        const version = await rpcCall('web3_clientVersion', []);
        console.log(`   ✅ Client Version: ${version}`);

        // Test 2: Get accounts
        console.log('\n2️⃣  Fetching Available Accounts...\n');
        const accounts = await rpcCall('eth_accounts', []);
        console.log(`   ✅ Found ${accounts.length} accounts:\n`);
        
        accounts.forEach((addr, i) => {
            console.log(`      Account ${i + 1}: ${addr}`);
        });

        // Test 3: Get chain ID
        console.log('\n3️⃣  Chain Configuration...\n');
        const chainId = await rpcCall('eth_chainId', []);
        console.log(`   Chain ID: ${chainId}`);
        
        const networkId = await rpcCall('net_version', []);
        console.log(`   Network ID: ${networkId}\n`);

        // Test 4: Get balances
        console.log('4️⃣  Account Balances...\n');
        for (let i = 0; i < Math.min(3, accounts.length); i++) {
            const balance = await rpcCall('eth_getBalance', [accounts[i], 'latest']);
            const balanceWei = BigInt(balance);
            const balanceEth = balanceWei / BigInt(10 ** 18);
            console.log(`   Account ${i + 1}: ${balanceEth} QTC`);
        }

        // Test 5: Block number
        console.log('\n5️⃣  Blockchain State...\n');
        const blockNum = await rpcCall('eth_blockNumber', []);
        console.log(`   Latest Block: ${blockNum}`);

        // Test 6: Gas price
        const gasPrice = await rpcCall('eth_gasPrice', []);
        console.log(`   Gas Price: ${gasPrice} wei\n`);

        console.log('=' .repeat(70));
        console.log('\n✅ All tests passed! MetaMask is ready to connect.\n');

    } catch (error) {
        console.error('❌ Connection failed:', error.message);
        process.exit(1);
    }
}

async function rpcCall(method, params) {
    try {
        const response = await axios.post(RPC_URL, {
            jsonrpc: '2.0',
            method,
            params,
            id: Date.now()
        }, {
            timeout: 5000
        });

        if (response.data.error) {
            throw new Error(response.data.error.message);
        }

        return response.data.result;
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            throw new Error(`Cannot connect to RPC server at ${RPC_URL}\nMake sure to run: node rpc-server.js`);
        }
        throw error;
    }
}

// Run tests
testMetaMaskConnection().catch(console.error);
