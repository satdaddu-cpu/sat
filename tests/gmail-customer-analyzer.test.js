const {
  normalizeGmailMessage,
  parseEmailAddress,
  rankCustomers
} = require('../src/integrations/GmailCustomerAnalyzer');

describe('GmailCustomerAnalyzer helpers', () => {
  test('should parse sender names and email addresses from header strings', () => {
    expect(parseEmailAddress('Alice Example <alice@example.com>')).toEqual({
      name: 'Alice Example',
      email: 'alice@example.com'
    });

    expect(parseEmailAddress('billing@example.com')).toEqual({
      name: '',
      email: 'billing@example.com'
    });
  });

  test('should normalize gmail metadata into ranking input', () => {
    const message = normalizeGmailMessage({
      id: 'msg-1',
      threadId: 'thread-1',
      internalDate: String(Date.UTC(2026, 5, 1)),
      payload: {
        headers: [
          { name: 'From', value: 'Alice Example <alice@acme.com>' },
          { name: 'Subject', value: 'Invoice for renewal follow up' }
        ]
      }
    });

    expect(message.fromEmail).toBe('alice@acme.com');
    expect(message.fromName).toBe('Alice Example');
    expect(message.keywordSignals.length).toBeGreaterThan(0);
    expect(message.receivedAt).toBe('2026-06-01T00:00:00.000Z');
  });

  test('should rank repeat business contacts above casual free-mail senders', () => {
    const now = Date.UTC(2026, 5, 2);
    const messages = [
      {
        fromEmail: 'alice@acme.com',
        fromName: 'Alice',
        subject: 'Invoice for contract renewal',
        timestamp: Date.UTC(2026, 5, 1),
        threadId: 'thread-1',
        keywordSignals: [{ weight: 10, reason: 'payment intent' }, { weight: 7, reason: 'renewal signal' }],
        isReplyLike: false
      },
      {
        fromEmail: 'alice@acme.com',
        fromName: 'Alice',
        subject: 'Re: proposal and payment timing',
        timestamp: Date.UTC(2026, 4, 28),
        threadId: 'thread-2',
        keywordSignals: [{ weight: 7, reason: 'commercial negotiation' }, { weight: 10, reason: 'payment intent' }],
        isReplyLike: true
      },
      {
        fromEmail: 'fan@gmail.com',
        fromName: 'Fan',
        subject: 'Hello there',
        timestamp: Date.UTC(2026, 5, 1),
        threadId: 'thread-3',
        keywordSignals: [],
        isReplyLike: false
      }
    ];

    const ranked = rankCustomers(messages, { now, currentUserEmail: 'owner@acme.com' });

    expect(ranked[0].email).toBe('alice@acme.com');
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
    expect(ranked[0].reasons).toContain('business email domain');
    expect(ranked[0].reasons).toContain('payment intent');
  });

  test('should skip messages from the account owner', () => {
    const ranked = rankCustomers([
      {
        fromEmail: 'owner@acme.com',
        fromName: 'Owner',
        subject: 'Sent item',
        timestamp: Date.UTC(2026, 5, 1),
        threadId: 'thread-self',
        keywordSignals: [],
        isReplyLike: false
      }
    ], { currentUserEmail: 'owner@acme.com', now: Date.UTC(2026, 5, 2) });

    expect(ranked).toEqual([]);
  });
});