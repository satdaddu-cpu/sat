const axios = require('axios');

const FREE_EMAIL_DOMAINS = new Set([
    'gmail.com',
    'googlemail.com',
    'hotmail.com',
    'outlook.com',
    'live.com',
    'msn.com',
    'yahoo.com',
    'icloud.com',
    'me.com',
    'aol.com',
    'proton.me',
    'protonmail.com'
]);

const KEYWORD_WEIGHTS = [
    { pattern: /invoice|payment|paid|billing/i, weight: 10, reason: 'payment intent' },
    { pattern: /order|purchase|buy|checkout/i, weight: 8, reason: 'order activity' },
    { pattern: /contract|proposal|quote|scope/i, weight: 7, reason: 'commercial negotiation' },
    { pattern: /renewal|subscription|upgrade/i, weight: 7, reason: 'renewal signal' },
    { pattern: /meeting|demo|call|follow\s*up/i, weight: 4, reason: 'active conversation' }
];

function getHeaderValue(headers = [], headerName) {
    const normalizedName = String(headerName || '').toLowerCase();
    const header = headers.find((item) => String(item.name || '').toLowerCase() === normalizedName);
    return header?.value || '';
}

function parseEmailAddress(rawValue = '') {
    const text = String(rawValue || '').trim();
    if (!text) {
        return { name: '', email: '' };
    }

    const bracketMatch = text.match(/^(.*?)(?:<([^>]+)>)$/);
    if (bracketMatch) {
        const name = bracketMatch[1].replace(/^"|"$/g, '').trim();
        const email = bracketMatch[2].trim().toLowerCase();
        return { name, email };
    }

    const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    if (emailMatch) {
        return { name: '', email: emailMatch[0].toLowerCase() };
    }

    return { name: text, email: '' };
}

function getKeywordSignals(subject = '') {
    const matches = [];

    for (const keyword of KEYWORD_WEIGHTS) {
        if (keyword.pattern.test(subject)) {
            matches.push(keyword);
        }
    }

    return matches;
}

function getRecencyScore(timestamp, now = Date.now()) {
    if (!timestamp) {
        return 0;
    }

    const ageInDays = Math.max(0, (now - timestamp) / (1000 * 60 * 60 * 24));

    if (ageInDays <= 7) {
        return 25;
    }

    if (ageInDays <= 30) {
        return 18;
    }

    if (ageInDays <= 90) {
        return 10;
    }

    if (ageInDays <= 180) {
        return 4;
    }

    return 0;
}

function normalizeGmailMessage(message = {}) {
    const headers = message.payload?.headers || [];
    const from = parseEmailAddress(getHeaderValue(headers, 'From'));
    const subject = getHeaderValue(headers, 'Subject');
    const timestamp = Number(message.internalDate || 0);

    return {
        id: message.id || '',
        threadId: message.threadId || '',
        fromName: from.name,
        fromEmail: from.email,
        subject,
        timestamp,
        receivedAt: timestamp ? new Date(timestamp).toISOString() : null,
        keywordSignals: getKeywordSignals(subject),
        isReplyLike: /^(re|fwd?):/i.test(subject.trim())
    };
}

function rankCustomers(messages = [], options = {}) {
    const now = options.now || Date.now();
    const currentUserEmail = String(options.currentUserEmail || '').toLowerCase();
    const grouped = new Map();

    for (const message of messages) {
        const normalized = message.fromEmail ? message : normalizeGmailMessage(message);

        if (!normalized.fromEmail || normalized.fromEmail === currentUserEmail) {
            continue;
        }

        if (!grouped.has(normalized.fromEmail)) {
            grouped.set(normalized.fromEmail, {
                email: normalized.fromEmail,
                name: normalized.fromName || normalized.fromEmail,
                domain: normalized.fromEmail.split('@')[1] || '',
                messageCount: 0,
                threadIds: new Set(),
                keywordReasons: new Set(),
                keywordWeight: 0,
                replyLikeCount: 0,
                lastContactAt: 0,
                latestSubject: ''
            });
        }

        const customer = grouped.get(normalized.fromEmail);
        customer.messageCount += 1;
        customer.lastContactAt = Math.max(customer.lastContactAt, normalized.timestamp || 0);
        customer.latestSubject = normalized.subject || customer.latestSubject;

        if (normalized.threadId) {
            customer.threadIds.add(normalized.threadId);
        }

        if (normalized.isReplyLike) {
            customer.replyLikeCount += 1;
        }

        for (const signal of normalized.keywordSignals || []) {
            customer.keywordWeight += signal.weight;
            customer.keywordReasons.add(signal.reason);
        }
    }

    return Array.from(grouped.values())
        .map((customer) => {
            const threadCount = customer.threadIds.size;
            const businessDomain = customer.domain && !FREE_EMAIL_DOMAINS.has(customer.domain);
            const activityScore = Math.min(40, (customer.messageCount * 7) + (threadCount * 3));
            const relationshipScore = Math.min(15, customer.replyLikeCount * 5);
            const keywordScore = Math.min(25, customer.keywordWeight);
            const recencyScore = getRecencyScore(customer.lastContactAt, now);
            const domainScore = businessDomain ? 10 : 0;
            const score = activityScore + relationshipScore + keywordScore + recencyScore + domainScore;
            const reasons = [];

            if (customer.messageCount > 1) {
                reasons.push(`${customer.messageCount} inbox messages`);
            }

            if (threadCount > 1) {
                reasons.push(`${threadCount} active threads`);
            }

            if (businessDomain) {
                reasons.push('business email domain');
            }

            if (customer.keywordReasons.size > 0) {
                reasons.push(...customer.keywordReasons);
            }

            if (recencyScore >= 18) {
                reasons.push('recent contact');
            }

            return {
                email: customer.email,
                name: customer.name,
                domain: customer.domain,
                score,
                messageCount: customer.messageCount,
                threadCount,
                replyLikeCount: customer.replyLikeCount,
                lastContactAt: customer.lastContactAt ? new Date(customer.lastContactAt).toISOString() : null,
                latestSubject: customer.latestSubject,
                reasons: Array.from(new Set(reasons)).slice(0, 5)
            };
        })
        .sort((left, right) => right.score - left.score || right.messageCount - left.messageCount || left.email.localeCompare(right.email));
}

class GmailCustomerAnalyzer {
    constructor(config = {}) {
        this.httpClient = config.httpClient || axios.create({ timeout: 20000 });
        this.userId = config.userId || process.env.GMAIL_USER || 'me';
        this.clientId = config.clientId || process.env.GMAIL_CLIENT_ID || '';
        this.clientSecret = config.clientSecret || process.env.GMAIL_CLIENT_SECRET || '';
        this.refreshToken = config.refreshToken || process.env.GMAIL_REFRESH_TOKEN || '';
        this.query = config.query || process.env.GMAIL_CUSTOMER_QUERY || 'in:inbox newer_than:180d';
        this.maxResults = Number(config.maxResults || process.env.GMAIL_CUSTOMER_MAX_RESULTS || 100);
        this.currentUserEmail = (config.currentUserEmail || process.env.GMAIL_ACCOUNT_EMAIL || '').toLowerCase();
    }

    isConfigured() {
        return Boolean(this.clientId && this.clientSecret && this.refreshToken);
    }

    async getAccessToken() {
        if (!this.isConfigured()) {
            throw new Error('Gmail analyzer is not configured. Set GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, and GMAIL_REFRESH_TOKEN.');
        }

        const body = new URLSearchParams({
            client_id: this.clientId,
            client_secret: this.clientSecret,
            refresh_token: this.refreshToken,
            grant_type: 'refresh_token'
        });

        const response = await this.httpClient.post('https://oauth2.googleapis.com/token', body.toString(), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        if (!response.data?.access_token) {
            throw new Error('Gmail OAuth token exchange did not return an access token.');
        }

        return response.data.access_token;
    }

    async listMessages(accessToken, options = {}) {
        const response = await this.httpClient.get(`https://gmail.googleapis.com/gmail/v1/users/${encodeURIComponent(this.userId)}/messages`, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            params: {
                maxResults: Math.max(1, Math.min(Number(options.maxResults || this.maxResults), 500)),
                q: options.query || this.query
            }
        });

        return response.data?.messages || [];
    }

    async getMessageMetadata(accessToken, messageId) {
        const response = await this.httpClient.get(`https://gmail.googleapis.com/gmail/v1/users/${encodeURIComponent(this.userId)}/messages/${encodeURIComponent(messageId)}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            params: {
                format: 'metadata',
                metadataHeaders: ['From', 'Subject', 'Date']
            }
        });

        return response.data;
    }

    async analyzeInbox(options = {}) {
        const accessToken = await this.getAccessToken();
        const messageRefs = await this.listMessages(accessToken, options);
        const messages = [];

        for (const messageRef of messageRefs) {
            const metadata = await this.getMessageMetadata(accessToken, messageRef.id);
            messages.push(normalizeGmailMessage(metadata));
        }

        const rankedCustomers = rankCustomers(messages, {
            currentUserEmail: options.currentUserEmail || this.currentUserEmail,
            now: options.now
        });

        const top = Math.max(1, Number(options.top || 10));

        return {
            scannedMessages: messages.length,
            query: options.query || this.query,
            customers: rankedCustomers,
            topCustomers: rankedCustomers.slice(0, top)
        };
    }
}

module.exports = {
    GmailCustomerAnalyzer,
    FREE_EMAIL_DOMAINS,
    getHeaderValue,
    getKeywordSignals,
    getRecencyScore,
    normalizeGmailMessage,
    parseEmailAddress,
    rankCustomers
};