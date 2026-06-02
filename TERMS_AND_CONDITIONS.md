# Terms and Conditions

## Quantum Blockchain Genesis Platform

**Effective Date:** June 2, 2026  
**Last Updated:** June 2, 2026

---

## 1. Acceptance of Terms

By accessing, downloading, installing, or using the Quantum Blockchain Genesis platform, software, APIs, documentation, and services (collectively, the "Platform"), you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, you must not use the Platform.

These Terms apply to:
- Web-based access (https://quantum-blockchain-genesis-production.up.railway.app)
- Node.js SDK and libraries
- Mobile applications (iOS Capacitor app, etc.)
- Command-line tools
- Smart contracts and bridge implementations
- API access and integrations

---

## 2. Intellectual Property Rights

### 2.1 Platform Ownership

The Quantum Blockchain Genesis platform, including all software, code, documentation, designs, graphics, and intellectual property, is owned by **Quantum Genesis Contributors** ("We," "Us," "Our") and is protected by copyright, trademark, and other intellectual property laws.

### 2.2 License Grant

Subject to these Terms, We grant you a non-exclusive, non-transferable, revocable license to:
- Use the Platform for lawful purposes only
- Access and review documentation
- Develop integrations with publicly available APIs
- Run nodes (validator or non-validator) on the Quantum Genesis network
- Create compatible wallets and applications

### 2.3 Restrictions

You may **not**:
- Copy, modify, or distribute the Platform without explicit written permission
- Reverse-engineer or attempt to derive source code (except where legally required)
- Remove or alter copyright notices, license headers, or proprietary markings
- Sublicense, rent, or lease the Platform
- Use the Platform to build competing blockchains or networks
- Claim ownership of or rebrand the Platform

### 2.4 Open Source Components

The Platform includes components licensed under open-source licenses (MIT, Apache 2.0, etc.). Your use of these components is governed by their respective licenses, which take precedence over these Terms where applicable. See the [LICENSE](LICENSE) file for details.

---

## 3. User Responsibilities

### 3.1 Eligibility

You represent and warrant that:
- You are at least 18 years old (or have reached the age of majority in your jurisdiction)
- You have the legal capacity to enter into binding agreements
- You are not located in a jurisdiction where blockchain technology or cryptocurrency is prohibited
- You are not a person or entity sanctioned by OFAC, UN, or similar regulatory bodies

### 3.2 Account Security

You are solely responsible for:
- Maintaining the confidentiality of your private keys and seed phrases
- Securing your wallet and account credentials
- All activities that occur using your credentials
- Verifying the authenticity of any instructions or communications purporting to be from Us

**We will never:**
- Ask you for your private keys
- Request your seed phrase via email, chat, or support channels
- Access your wallet without explicit user authorization

### 3.3 Lawful Use

You agree to use the Platform only for lawful purposes and in compliance with all applicable laws and regulations, including but not limited to:
- Anti-money laundering (AML) regulations
- Know-your-customer (KYC) requirements
- Sanctions laws
- Export control regulations
- Local cryptocurrency regulations

You must not use the Platform to:
- Facilitate illegal activities (fraud, theft, money laundering, etc.)
- Violate intellectual property rights
- Harass, threaten, or intimidate others
- Transmit malware or harmful code
- Conduct denial-of-service attacks
- Engage in market manipulation or price fixing

---

## 4. Financial Disclaimers

### 4.1 Not Financial Advice

**The Quantum Blockchain Genesis platform and all associated materials are provided for informational purposes only and do not constitute financial advice, investment advice, or a recommendation to buy, sell, or hold any cryptocurrency or digital asset.**

We do not:
- Advise on investment strategies
- Guarantee returns or profits
- Promise price appreciation
- Recommend specific trading decisions

### 4.2 Risk Acknowledgment

**You acknowledge and accept the following risks:**

**Market Risk:**
- QTC token price volatility is inherent and unpredictable
- Market conditions may result in significant losses
- Liquidity may be limited

**Technology Risk:**
- Blockchain technology is relatively new and unproven
- Smart contracts may contain bugs or vulnerabilities
- Network upgrades may cause unexpected behavior
- Bridge mechanisms may fail or experience downtime

**Regulatory Risk:**
- Cryptocurrency regulations are evolving and uncertain
- Your jurisdiction may introduce restrictions or bans
- Tax implications are complex and jurisdiction-specific
- Regulatory changes may reduce asset value

**Counterparty Risk:**
- Bridge operators may cease operations
- RPC providers may fail or become unavailable
- Validators may act maliciously
- Network consensus may fork or split

### 4.3 No Guarantees

The Platform is provided "AS-IS" without warranties of any kind. We do not guarantee:
- Continuous availability or uptime
- Error-free or secure operation
- Protection against hacking or theft
- That funds cannot be lost
- Recovery of lost private keys

### 4.4 Personal Due Diligence

Before using the Platform, you should:
- Understand blockchain technology and its risks
- Research QTC token fundamentals and market conditions
- Consult with financial and legal advisors
- Understand tax implications in your jurisdiction
- Only invest funds you can afford to lose completely

---

## 5. Bridge and Cross-Chain Operations

### 5.1 Bitcoin Bridge

**Operation:** The Bitcoin-Quantum bridge allows users to lock Bitcoin and mint QTC tokens (and vice versa).

**Fee Structure:**
- Bridge fee: 0.1% on both directions (lock and burn)
- Transaction fees are deducted automatically
- Additional network fees may apply

**Confirmation Requirements:**
- Bitcoin transactions: Minimum 3 confirmations (~30 minutes)
- Quantum transactions: Standard block confirmation (~10 minutes)

**User Responsibilities:**
- Verify Bitcoin and Quantum addresses before confirming transfers
- Understand that blockchain transactions are irreversible
- Monitor transfer status and report issues promptly
- Ensure adequate network fees are included

### 5.2 Limitations of Bridge

We do not guarantee:
- Atomic (instant) settlement
- Protection against Bitcoin network congestion
- Parity between QTC and BTC prices
- Availability during network upgrades or incidents
- Recovery of funds lost to incorrect addresses

### 5.3 Bridge Suspension

We reserve the right to:
- Suspend bridge operations for security incidents
- Modify bridge parameters (fees, confirmation requirements, limits)
- Implement transaction limits or daily caps
- Halt operations if regulatory requirements demand it
- Conduct emergency maintenance

Users will be notified of planned suspensions; emergency suspensions may occur without notice.

---

## 6. Validator Operations

### 6.1 Validator Requirements

To run a validator node, you must:
- Maintain a minimum stake of **1,000 QTC** (subject to change)
- Run reliable infrastructure with 99.5% uptime
- Follow all validation rules and consensus protocols
- Not engage in malicious activities (double-signing, censorship, etc.)
- Comply with all applicable laws

### 6.2 Slashing and Penalties

We reserve the right to implement slashing penalties:
- **Downtime slashing:** 1-5% of stake for missed proposals/signatures
- **Malicious behavior slashing:** 10-100% of stake for protocol violations
- **Double-signing slashing:** 100% of stake (permanent removal)

Slashed stakes are permanently forfeited and used to secure the network.

### 6.3 Validator Liability

Validators acknowledge:
- Running a validator is optional and carries financial risk
- Slashing may result in partial or complete loss of staked funds
- We are not liable for validator losses
- You cannot recover slashed stakes
- Validator rewards are not guaranteed

---

## 7. DeFi and Liquidity Pools

### 7.1 Liquidity Provider Risks

By providing liquidity, you assume:
- **Impermanent loss:** Price divergence between pooled assets
- **Slippage:** Actual swap price may differ from expected price
- **Smart contract risk:** Bugs or exploits may result in fund loss
- **Regulatory risk:** DeFi regulations may classify pools as securities

### 7.2 Pool Parameters

Pool parameters (fees, swap mechanics, incentives) may be modified:
- No advance notice will be provided for technical improvements
- Protocol changes require community governance approval
- Migration to new pool versions may be mandatory

### 7.3 Yield and Rewards

- Liquidity provider rewards are not guaranteed
- Rewards may be reduced or eliminated
- APY/APR figures are estimates and may change
- Tax implications of yield farming are your responsibility

---

## 8. Limitation of Liability

### 8.1 Excluded Damages

**TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR:**

- Lost profits, revenue, or anticipated savings
- Indirect, incidental, special, consequential, or punitive damages
- Loss of data, cryptocurrency, or digital assets
- Loss of business opportunities or goodwill
- Damages resulting from use of the Platform or inability to use the Platform
- Damages from third-party services or integrations

This limitation applies even if We have been advised of the possibility of such damages.

### 8.2 Total Liability Cap

**Our total liability under these Terms shall not exceed the greater of:**
- The amount you paid to use the Platform in the 12 months preceding the claim, or
- $100 USD

### 8.3 Essential Provision

You acknowledge that this limitation is an essential provision of these Terms. Without this limitation, We would not offer the Platform.

---

## 9. Disclaimer of Warranties

**THE PLATFORM IS PROVIDED "AS-IS" AND "AS-AVAILABLE" WITHOUT REPRESENTATIONS OR WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED.**

We specifically disclaim:
- Warranties of merchantability, fitness for a particular purpose, or non-infringement
- Warranties that the Platform will be uninterrupted, secure, or error-free
- Warranties regarding the accuracy, completeness, or reliability of content
- Warranties that bugs or vulnerabilities will be fixed
- Warranties regarding third-party services or integrations

---

## 10. Indemnification

You agree to indemnify, defend, and hold harmless We, our officers, directors, employees, and agents from any claims, damages, losses, or expenses (including attorney fees) arising from:
- Your use of the Platform
- Your violation of these Terms
- Your violation of applicable laws
- Your infringement of third-party rights
- Your transactions or interactions with other users

---

## 11. User Data and Privacy

### 11.1 Data Collection

We collect and process:
- Wallet addresses and transaction data (publicly recorded on blockchain)
- API usage patterns and analytics
- Technical data (IP address, browser type, device information)
- Voluntarily provided information (support requests, feedback)

### 11.2 Privacy Practices

- We do not store private keys or seed phrases
- We do not sell user data to third parties
- We comply with applicable data protection laws (GDPR, CCPA, etc.)
- See our [Privacy Policy](PRIVACY_POLICY.md) for complete details

### 11.3 Blockchain Data

All blockchain transactions are public and permanently recorded. We cannot:
- Delete or modify transaction history
- Reverse completed transactions
- Hide wallet addresses or transaction amounts

---

## 12. Third-Party Services

### 12.1 No Endorsement

The Platform may link to or integrate third-party services (exchanges, wallets, validators, etc.). These links and integrations do not constitute endorsement.

### 12.2 Third-Party Liability

We are not responsible for:
- Content or practices of third-party services
- Availability or performance of third-party services
- Losses resulting from third-party services
- Security practices of third-party providers

Your use of third-party services is governed by their terms, not ours.

### 12.3 RPC Provider Reliance

The Platform relies on Bitcoin and Ethereum RPC providers (BlockCypher, Infura, etc.). We are not responsible for:
- RPC provider outages or slowdowns
- RPC provider policy changes
- Losses resulting from RPC failures
- Accuracy of RPC-provided data

---

## 13. Modification of Terms

### 13.1 Right to Modify

We reserve the right to modify these Terms at any time. Modifications are effective immediately upon posting.

### 13.2 Notification

For material changes, We will provide notice via:
- Email to users with registered accounts
- Notice on the Platform homepage
- GitHub repository updates

### 13.3 Continued Use

Your continued use of the Platform after modifications constitutes acceptance of the updated Terms. If you do not agree, you must discontinue use.

---

## 14. Termination

### 14.1 Termination by You

You may stop using the Platform at any time. Upon termination:
- Your wallet continues to exist on the blockchain
- Your funds remain your responsibility
- We retain no obligation to support you

### 14.2 Termination by Us

We may terminate or suspend your access if:
- You violate these Terms
- You engage in illegal activities
- You attempt to harm the Platform or other users
- Required by law or regulatory action
- Technical necessity or maintenance

### 14.3 Survival

The following sections survive termination:
- Intellectual Property Rights (Section 2)
- Financial Disclaimers (Section 4)
- Limitation of Liability (Section 8)
- Indemnification (Section 10)
- Governing Law (Section 16)

---

## 15. Geographic Restrictions

### 15.1 Prohibited Jurisdictions

The Platform is not available to residents of:
- Countries under U.S., EU, or UN sanctions
- Jurisdictions where cryptocurrency is prohibited by law
- Jurisdictions where We determine legal compliance is not feasible

### 15.2 Regulatory Compliance

Users are responsible for complying with laws in their jurisdiction, including:
- Cryptocurrency licensing requirements
- Tax reporting obligations
- Securities law compliance
- AML/KYC requirements
- Export controls

---

## 16. Governing Law and Dispute Resolution

### 16.1 Governing Law

These Terms are governed by the laws of **Delaware, USA**, without regard to conflict-of-law principles.

### 16.2 Dispute Resolution

**Arbitration:** Any dispute arising under these Terms shall be resolved through binding arbitration administered by **JAMS** (Judicial Arbitration and Mediation Services) under its Comprehensive Arbitration and Mediation Rules.

- Arbitration shall be conducted in **Wilmington, Delaware**
- Each party bears its own attorney fees and costs
- Arbitration decision is final and binding

**Exceptions:** Notwithstanding the above, either party may seek injunctive relief in court for intellectual property violations or breach of confidentiality obligations.

### 16.3 Class Action Waiver

You waive the right to participate in class action lawsuits. All claims must be brought individually.

### 16.4 Statute of Limitations

Any claim must be filed within **1 year** of the event giving rise to the claim. Claims filed after this period are barred.

---

## 17. Severability

If any provision of these Terms is found to be unenforceable, that provision shall be modified to the minimum extent necessary to make it enforceable, or if impossible, severed. The remaining provisions shall remain in full force and effect.

---

## 18. Entire Agreement

These Terms, along with any additional policies (Privacy Policy, Security Policy), constitute the entire agreement between you and Us regarding the Platform. They supersede all prior understandings and agreements, whether written or oral.

---

## 19. Contact and Support

### 19.1 Questions or Concerns

For questions about these Terms, please contact:

**Email:** neo0102me@gmail.com  
**GitHub Issues:** https://github.com/Deluciferrral/quantum-blockchain-Genesis/issues

### 19.2 Legal Notices

Any legal notices or demands must be sent to:

```
Quantum Genesis Project
c/o Project Maintainer
Email: neo0102me@gmail.com
```

---

## 20. Special Provisions for Developers and Partners

### 20.1 Developer License

Developers integrating with the Platform agree to:
- Clearly disclose that they are using Quantum Blockchain Genesis
- Not misrepresent the Platform or claim ownership
- Report security vulnerabilities responsibly
- Not use the Platform for competing blockchain projects

### 20.2 Attribution

Developers must include a notice such as:
```
This application uses Quantum Blockchain Genesis.
Learn more: https://github.com/Deluciferrral/quantum-blockchain-Genesis
```

### 20.3 Validator Requirements

Validator operators agree to:
- Maintain technical standards outlined in docs/VALIDATOR_OPERATIONS.md
- Follow consensus rules without modification
- Not coordinate with other validators to manipulate the network
- Maintain at least 99.5% uptime during normal conditions
- Report infrastructure issues to the community

---

## 21. Acknowledgment

**BY USING THE PLATFORM, YOU ACKNOWLEDGE THAT:**

✅ You have read and understood these Terms and Conditions  
✅ You accept all risks associated with blockchain technology  
✅ You are not using the Platform for illegal purposes  
✅ You understand that cryptocurrency transactions are irreversible  
✅ You accept the limitation of liability and disclaimer of warranties  
✅ You are solely responsible for your funds and private keys  
✅ You will comply with all applicable laws in your jurisdiction  

---

## 22. Final Note

The Quantum Blockchain Genesis platform is an experimental blockchain project. While we have implemented security best practices, blockchain technology inherits certain risks that cannot be fully eliminated. Use the Platform only with funds you can afford to lose completely.

For the latest updates to these Terms, visit: https://github.com/Deluciferrral/quantum-blockchain-Genesis/blob/main/TERMS_AND_CONDITIONS.md

---

**Last Updated:** June 2, 2026  
**Version:** 1.0.0  
**Status:** Effective

---

© 2026 Quantum Genesis Contributors. All rights reserved.
