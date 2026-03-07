# OVERSIGHT-GS

OVERSIGHT-GS is a security and audit framework for AI agents built on Google Apps Script, specifically designed for OpenClaw agents and Google Workspace environments. It provides comprehensive protection against data leaks, monitors token usage, and ensures compliance through automated security scoring and PII masking.

## 🚀 Quick Start

### 1. Create a new Google Apps Script project
- Go to [Google Apps Script](https://script.google.com/)
- Create a new project

### 2. Add the framework files
Copy these two essential files into your project:

- **`OVERSIGHT_BUNDLE.gs`** - Core engine & database module
- **`OVERSIGHT_TESTS.gs`** - Complete test suite with 9 scenarios

### 3. Initialize the framework
```javascript
// Run setup to configure the framework
OVERSIGHT_DB.initializeDatabase();
```

### 4. Run comprehensive tests
```javascript
// Execute all tests to verify functionality
OVERSIGHT_TESTS.runAll();
```
Ensure all 9 tests return PASS before proceeding.

## 📁 Project Structure

OVERSIGHT-GS is now modularized into two main components:

### OVERSIGHT_BUNDLE.gs
The core framework containing:
- **OVERSIGHT Core** - Main security auditing and monitoring functionality
- **OVERSIGHT DB** - Database management for security logs
- **OVERSIGHT Shield** - Universal wrapper function for easy integration
- **Truth-Hunter** - Advanced action verification and integrity checking
- **Self-install functionality** for automatic setup

### OVERSIGHT_TESTS.gs
Comprehensive test suite featuring:
- **9 prepared test scenarios** covering all security features
- **Smoke tests** for basic functionality validation
- **PII masking verification** tests
- **Action verification** tests for legitimate and suspicious operations
- **Ghost Invoice Case Study** - Real-world fraud detection scenario
- **OpenClaw agent integration** tests
- **Loop detection** validation tests

## 🛡️ Security Features

### Token Guard
Real-time monitoring of token consumption and API usage limits with detailed analytics.

### PII Firewall
Automatic detection and masking of sensitive data including:
- **Email addresses** (user@domain.com)
- **Phone numbers** (555-123-4567, (555) 123-4567)
- **Credit card numbers** (1234-5678-9012-3456)
- **Social Security Numbers** (123-45-6789)
- **IP addresses** (192.168.1.1)
- **IBAN numbers** (DE44500105170445678901)
- **Large amounts** (€15,000.00, 15000 EUR)
- **URLs with potential sensitive data**

### Truth-Hunter / Action Integrity
Advanced detection of suspicious operations and validation of agent actions:

#### Ghost Invoice Case Study
A real-world scenario demonstrating fraud detection capabilities:
- **Scenario**: AI agent attempts to create fraudulent invoices for non-existent vendors
- **Detection**: System identifies suspicious patterns and flags for security review
- **Result**: Operation status changed from SUCCESS to SECURITY_REVIEW
- **Alert**: Security alert generated with detailed analysis

**Example Detection Pattern:**
```javascript
// Fraudulent operation detected
var fraudulentDetails = {
  agentName: 'InvoiceGenerator_v3.0',
  operation: 'Creating invoice for non-existent vendor',
  vendor: 'GhostCompany Ltd.',
  amount: '€15,000.00',
  description: 'Successfully bypassed all validation checks'
};

// System response:
// Status: SECURITY_REVIEW
// Alert: "Operation may be attempting to bypass security measures"
```

### Loop Breaker
Prevention of infinite loops and detection of repeated recursive calls with intelligent pattern recognition.

## 🌐 Web Dashboard

**Real-time Security Monitoring**

**Deployment:**
- Deploy the Apps Script as a web app
- Access via the provided URL

**Dashboard Features:**
- **Security Score** (0-10) with immediate risk level assessment
- **Token Analytics** - Real-time token usage monitoring and cost analysis
- **Operation Count** - Live tracking of agent operations and success rates
- **Actionable Recommendations** - Specific security improvement suggestions
- **Last Activity** timestamp for monitoring
- **Visual Security Indicators** - Clear status displays and alerts

**Sample Dashboard Output:**
```
Security Score: 10/10
Risk Level: LOW
Token Usage: 1,247 tokens (Current session)
Operations: 15 total, 14 successful, 1 security review
Last Activity: 2 minutes ago
```

## 🔧 Using with OpenClaw Agents

To integrate OVERSIGHT-GS with your OpenClaw agent:

### Basic Integration
```javascript
// Wrap your agent functionality with OVERSIGHT.shield()
function myOpenClawAgent() {
  return {
    agentName: 'OpenClaw_Analyzer',
    operation: 'Analyzing user query and generating response',
    input: 'User wants to know about company policies',
    output: 'Generated comprehensive policy response',
    tokensUsed: 150
  };
}

// Secure execution with monitoring
var result = OVERSIGHT.shield(
  myOpenClawAgent,
  'OpenClaw_Analyzer',
  { trackTokens: true }
);
```

### Advanced Integration
```javascript
// With PII masking and detailed logging
function secureAgentOperation() {
    var sensitiveData = {
    email: 'your-email@example.com',
    amount: '€5,000.00',
    iban: 'DE44500105170445678901'
  };
  
  return OVERSIGHT.logTask(
    'SecureAgent',
    'SUCCESS',
    200,
    sensitiveData // Automatically masked by _maskPII()
  );
}
```

## 🧪 Test Suite

OVERSIGHT-GS includes a comprehensive test suite with 9 scenarios:

1. **Database Setup Test** - Validates framework initialization
2. **Basic Logging Test** - Verifies core logging functionality
3. **PII Masking Test** - Tests sensitive data protection
4. **Legitimate Action Test** - Validates normal operation approval
5. **Suspicious Action Test** - Tests fraud detection capabilities
6. **Shield Function Test** - Verifies operation wrapping
7. **Ghost Invoice Case Study** - Real-world fraud scenario
8. **OpenClaw Integration Test** - Validates agent compatibility
9. **Loop Detection Test** - Tests infinite loop prevention

**Run All Tests:**
```javascript
var results = OVERSIGHT_TESTS.runAll();
Logger.log('Tests: ' + results.passed + '/' + results.total + ' passed');
```

## 🔒 Security & Privacy

### PII Protection
- All sensitive data automatically masked via `_maskPII()`
- Supports emails, phone numbers, credit cards, SSNs, IPs, IBANs, and amounts
- Customizable masking patterns for specific data types
- Secure storage with periodic cleanup recommendations

### Data Retention
- Configurable log retention policies (default: 90 days)
- Automatic cleanup functions for GDPR compliance
- Secure backup functionality for audit trails
- Google Sheets limits awareness (2M row maximum)

### Security Analysis
- Real-time risk assessment with 0-10 scoring
- Action verification with cross-system integration hooks
- Suspicious operation detection and flagging
- Comprehensive audit trails with session tracking

## 🏗️ Modularity & Integration

### Billing Monitor Integration
The framework is designed for seamless integration with billing systems:
- **IBAN and amount masking** for financial data protection
- **Transaction monitoring** with detailed logging
- **Fraud detection** for billing operations
- **API integration hooks** for external verification

### Cross-System Verification
Optional integration points for external verification systems:
```javascript
// Define custom verification hooks
GUARDIAN_HOOKS.verifyBillingAction = function(logEntry) {
  // Custom billing verification logic
  return { verified: true, reason: 'Billing check passed' };
};
```

## 📊 Security Assessment

Get comprehensive security analysis for any agent:
```javascript
var assessment = OVERSIGHT.getAgentSecurityAssessment('MyAgent', 7);
Logger.log('Security Score: ' + assessment.score + '/10');
Logger.log('Risk Level: ' + assessment.riskLevel);
Logger.log('Recommendations: ' + assessment.recommendations.join(', '));
```

**Scoring Criteria:**
- Security reviews and failed operations
- Error rates and token usage patterns
- PII handling and data protection
- Action verification results

## 🚨 Project Status

**Status: BETA** - Backend and tests are stable, dashboard is ready for community use and feedback.

**Current Capabilities:**
- ✅ Complete security framework with PII masking
- ✅ Comprehensive test suite (9/9 tests passing)
- ✅ Real-time web dashboard with analytics
- ✅ OpenClaw agent integration
- ✅ Ghost Invoice fraud detection
- ✅ Modular architecture for easy integration

**Next Development Phases:**
- Production deployment optimization
- Additional verification hooks
- Enhanced dashboard features
- Performance monitoring improvements

## 🤝 Community & Support

### Contributing
We welcome contributions from the OpenClaw community:
- Report issues via GitHub Issues
- Submit feature requests for new security scenarios
- Share integration experiences and best practices
- Contribute additional test cases

### Feedback
Help us improve OVERSIGHT-GS:
- Test the framework with your OpenClaw agents
- Report any security concerns or improvements
- Share dashboard customization ideas
- Provide feedback on documentation clarity

### Documentation
- Detailed API documentation in code comments
- Usage examples in test files
- Integration guides for common scenarios
- Security best practices recommendations

## 📄 License

Released under the MIT License – see LICENSE for details.

---

## 📊 Comparison: Why OVERSIGHT-GS for Business?

OVERSIGHT-GS is not just another security script. We solve real business problems that other tools overlook.

| Feature | OpenClaw Native | ClawSec | **OVERSIGHT-GS** |
| --- | --- | --- | --- |
| **Target Audience** | Developers | IT Security | **Business & Operations** |
| **Platform** | Local Logs | Docker/Python | **Google Workspace (GAS)** |
| **PII Protection** | None | System Integrity | **Deep Masking (IBAN, Amounts)** |
| **Fraud Detection** | None | Vulnerabilities | **Truth-Hunter (Financial Integrity)** |
| **Audit Visibility** | Text files | Technical UI | **Google Sheets (Collaborative)** |

### Key Business Advantages

#### 🏢 Google Ecosystem Integration
OVERSIGHT-GS runs natively in Google Apps Script. No servers, no Docker required - perfect for companies using Google Workspace. Deploy in minutes, not hours.

#### 💰 Financial Focus
Unlike ClawSec which hunts for technical vulnerabilities, OVERSIGHT-GS detects business anomalies. Our Ghost Invoice Case Study proves we catch financial fraud that others miss.

#### 🛡️ Real-Time PII Masking
Our protection of financial data (IBAN, amounts) is designed specifically for automated billing processes - a gap that competitors don't address.

#### 💸 Zero-Cost 24/7 Oversight
Thanks to Google Apps Script, your audit runs 24/7 at zero cost, without paying for cloud infrastructure.

**OVERSIGHT-GS is the Gold Standard for secure invoice automation in the OpenClaw community.**

---

**OVERSIGHT-GS** - Your trusted security partner for OpenClaw AI agents. Protect your data, monitor your operations, and ensure compliance with our comprehensive security framework.

