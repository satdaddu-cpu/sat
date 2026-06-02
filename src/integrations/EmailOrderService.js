const { ImapFlow } = require('imapflow');

class EmailOrderService {
    constructor({ executor }) {
        this.executor = executor;
        this.enabled = process.env.EMAIL_ORDERS_ENABLED === 'true';
        this.imapHost = process.env.EMAIL_IMAP_HOST || '';
        this.imapPort = Number(process.env.EMAIL_IMAP_PORT || 993);
        this.imapSecure = process.env.EMAIL_IMAP_SECURE !== 'false';
        this.imapUser = process.env.EMAIL_IMAP_USER || '';
        this.imapPassword = process.env.EMAIL_IMAP_PASSWORD || '';
        this.mailbox = process.env.EMAIL_IMAP_MAILBOX || 'INBOX';
        this.pollIntervalMs = Number(process.env.EMAIL_ORDERS_POLL_INTERVAL_MS || 30000);
        this.autoProcess = process.env.EMAIL_ORDERS_AUTO_PROCESS !== 'false';

        this.orders = [];
        this.maxOrders = 200;
        this.lastPollAt = null;
        this.lastError = null;
        this.pollingTimer = null;
        this.isPolling = false;
    }

    isConfigured() {
        return Boolean(this.imapHost && this.imapUser && this.imapPassword);
    }

    isReady() {
        return this.enabled && this.isConfigured();
    }

    getStatus() {
        return {
            enabled: this.enabled,
            configured: this.isConfigured(),
            ready: this.isReady(),
            mailbox: this.mailbox,
            pollIntervalMs: this.pollIntervalMs,
            autoProcess: this.autoProcess,
            isPolling: this.isPolling,
            trackedOrders: this.orders.length,
            lastPollAt: this.lastPollAt,
            lastError: this.lastError
        };
    }

    getOrders(limit = 50) {
        return this.orders.slice(0, Math.max(1, Math.min(limit, this.maxOrders)));
    }

    getOrderById(id) {
        return this.orders.find((order) => order.id === id) || null;
    }

    addOrder(order) {
        this.orders.unshift(order);
        if (this.orders.length > this.maxOrders) {
            this.orders.length = this.maxOrders;
        }
    }

    parseOrderCommand(subject, body = '') {
        const text = `${subject || ''}\n${body || ''}`.trim();
        const sendRegex = /SEND\s+([0-9]+(?:\.[0-9]+)?)\s+QTC\s+TO\s+([a-zA-Z0-9]+)(?:\s+FROM\s+([a-zA-Z0-9]+))?/i;
        const match = text.match(sendRegex);

        if (!match) {
            return null;
        }

        return {
            type: 'send_qtc',
            amount: Number(match[1]),
            toAddress: match[2],
            fromAddress: match[3] || null,
            raw: match[0]
        };
    }

    async pollOnce() {
        if (!this.isReady()) {
            throw new Error('Email order polling is not ready. Configure and enable email IMAP settings.');
        }

        if (this.isPolling) {
            return { polled: false, reason: 'poll-in-progress' };
        }

        this.isPolling = true;
        const client = new ImapFlow({
            host: this.imapHost,
            port: this.imapPort,
            secure: this.imapSecure,
            auth: {
                user: this.imapUser,
                pass: this.imapPassword
            },
            logger: false
        });

        const result = {
            polled: true,
            found: 0,
            ingested: 0,
            processed: 0
        };

        try {
            await client.connect();
            const lock = await client.getMailboxLock(this.mailbox);
            try {
                const unseen = await client.search({ seen: false });
                result.found = unseen.length;

                for await (const message of client.fetch(unseen, { uid: true, envelope: true })) {
                    const orderId = `email-${message.uid}-${Date.now()}`;
                    const subject = message.envelope?.subject || '(no subject)';
                    const from = message.envelope?.from?.[0]?.address || 'unknown';
                    const command = this.parseOrderCommand(subject);

                    const order = {
                        id: orderId,
                        uid: message.uid,
                        source: 'email',
                        from,
                        subject,
                        receivedAt: new Date().toISOString(),
                        status: command ? 'pending' : 'ignored',
                        reason: command ? null : 'No supported order command found in email subject/body.',
                        command,
                        execution: null
                    };

                    this.addOrder(order);
                    result.ingested += 1;

                    if (this.autoProcess && command) {
                        const execution = await this.processOrder(order.id);
                        if (execution?.processed) {
                            result.processed += 1;
                        }
                    }

                    await client.messageFlagsAdd(message.uid, ['\\Seen']);
                }
            } finally {
                lock.release();
            }

            this.lastError = null;
            this.lastPollAt = new Date().toISOString();
            return result;
        } catch (error) {
            this.lastError = error.message;
            throw error;
        } finally {
            this.isPolling = false;
            await client.logout().catch(() => undefined);
        }
    }

    async processOrder(orderId) {
        const order = this.getOrderById(orderId);
        if (!order) {
            throw new Error('Order not found');
        }

        if (!order.command) {
            order.status = 'ignored';
            order.reason = 'Order has no executable command.';
            return { processed: false, order };
        }

        if (order.status === 'processed') {
            return { processed: false, order, reason: 'already-processed' };
        }

        try {
            const executionResult = await this.executor(order.command);
            order.status = 'processed';
            order.execution = executionResult;
            order.processedAt = new Date().toISOString();
            return { processed: true, order };
        } catch (error) {
            order.status = 'failed';
            order.reason = error.message;
            return { processed: false, order };
        }
    }

    startAutoPolling() {
        if (!this.isReady() || this.pollingTimer) {
            return false;
        }

        this.pollingTimer = setInterval(() => {
            this.pollOnce().catch((error) => {
                this.lastError = error.message;
            });
        }, this.pollIntervalMs);

        return true;
    }

    stopAutoPolling() {
        if (!this.pollingTimer) {
            return false;
        }

        clearInterval(this.pollingTimer);
        this.pollingTimer = null;
        return true;
    }
}

module.exports = { EmailOrderService };
