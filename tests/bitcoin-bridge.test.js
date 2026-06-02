const BitcoinBridge = require('../src/bitcoin/BitcoinBridge');

describe('BitcoinBridge', () => {
	test('should initialize with stats and mode fields', () => {
		const bridge = new BitcoinBridge();
		const stats = bridge.getBridgeStats();

		expect(stats).toBeDefined();
		expect(typeof stats).toBe('object');
		expect(Object.prototype.hasOwnProperty.call(stats, 'bitcoinNetwork')).toBe(true);
		expect(Object.prototype.hasOwnProperty.call(stats, 'realNodeMode')).toBe(true);
	});
});