/**
 * OVERSIGHT_TEST - Test suite for the OVERSIGHT-GS security & audit framework
 * 
 * This file contains test functions to verify the security functionality
 * of the OVERSIGHT-GS framework including PII masking, security analysis,
 * action verification, and audit summary generation.
 * 
 * Focus: Security & Audit for OpenClaw Community
 * Priority: PII Masking (Security) and Action Verification (Truthfulness)
 * 
 * @author OVERSIGHT-GS Framework
 * @version 1.0.0
 */

/**
 * Test suite for OVERSIGHT-GS framework
 */
var OVERSIGHT_TEST = (function() {
  'use strict';
  
  /**
   * Run all tests for the OVERSIGHT-GS framework
   * @returns {Object} Test results summary
   */
  function runAllTests() {
    Logger.log('=== Starting OVERSIGHT-GS Security Test Suite ===');
    
    var results = {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      tests: []
    };
    
    // Test 1: Security database initialization
    results.tests.push(_runTest('Security Database Initialization', _testDatabaseInitialization));
    
    // Test 2: PII masking functionality
    results.tests.push(_runTest('PII Masking', _testPIIMasking));
    
    // Test 3: Security analysis
    results.tests.push(_runTest('Security Analysis', _testSecurityAnalysis));
    
    // Test 4: Action verification
    results.tests.push(_runTest('Action Verification', _testActionVerification));
    
    // Test 5: Secure logging functionality
    results.tests.push(_runTest('Secure Logging', _testSecureLogging));
    
    // Test 6: Security audit summary
    results.tests.push(_runTest('Security Audit Summary', _testAuditSummary));
    
    // Calculate totals
    results.totalTests = results.tests.length;
    results.passedTests = results.tests.filter(function(test) { return test.passed; }).length;
    results.failedTests = results.tests.length - results.passedTests;
    
    Logger.log('=== Test Results ===');
    Logger.log('Total Tests: ' + results.totalTests);
    Logger.log('Passed: ' + results.passedTests);
    Logger.log('Failed: ' + results.failedTests);
    Logger.log('Success Rate: ' + Math.round((results.passedTests / results.totalTests) * 100) + '%');
    
    return results;
  }
  
  /**
   * Run a single security test and capture results
   * @private
   * @param {string} testName - Name of the test
   * @param {Function} testFunction - The test function to execute
   * @returns {Object} Test result
   */
  function _runTest(testName, testFunction) {
    Logger.log('Running security test: ' + testName);
    
    var result = {
      name: testName,
      passed: false,
      error: null,
      details: null
    };
    
    try {
      var testResult = testFunction();
      result.passed = testResult.success;
      result.details = testResult.message || 'Test completed successfully';
      
      if (!testResult.success) {
        result.error = testResult.error;
      }
      
    } catch (error) {
      result.passed = false;
      result.error = error.message;
      result.details = 'Test threw an exception: ' + error.message;
    }
    
    Logger.log('Test ' + (result.passed ? 'PASSED' : 'FAILED') + ': ' + testName);
    if (result.error) {
      Logger.log('Error: ' + result.error);
    }
    
    return result;
  }
  
  /**
   * Test security database initialization
   * @private
   * @returns {Object} Test result
   */
  function _testDatabaseInitialization() {
    try {
      // Initialize security database
      var initResult = OVERSIGHT_DB.initializeDatabase();
      
      if (!initResult.success) {
        return {
          success: false,
          error: 'Security database initialization failed: ' + initResult.error
        };
      }
      
      // Check if ledger sheet exists
      var ledgerSheet = OVERSIGHT_DB.getLedgerSheet();
      if (!ledgerSheet) {
        return {
          success: false,
          error: 'Security ledger sheet not accessible after initialization'
        };
      }
      
      // Check if metadata sheet exists
      var metadataSheet = OVERSIGHT_DB.getMetadataSheet();
      if (!metadataSheet) {
        return {
          success: false,
          error: 'System metadata sheet not accessible after initialization'
        };
      }
      
      // Verify security features are enabled
      var metadataData = metadataSheet.getDataRange().getValues();
      var piiMaskingEnabled = false;
      var securityLevelHigh = false;
      
      for (var i = 0; i < metadataData.length; i++) {
        if (metadataData[i][0] === 'PII Masking' && metadataData[i][1] === 'ENABLED') {
          piiMaskingEnabled = true;
        }
        if (metadataData[i][0] === 'Security Level' && metadataData[i][1] === 'HIGH') {
          securityLevelHigh = true;
        }
      }
      
      if (!piiMaskingEnabled || !securityLevelHigh) {
        return {
          success: false,
          error: 'Security features not properly configured'
        };
      }
      
      return {
        success: true,
        message: 'Security database initialized successfully with PII masking and security analysis enabled'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Test PII masking functionality
   * @private
   * @returns {Object} Test result
   */
  function _testPIIMasking() {
    try {
      // Test PII masking with sensitive data
      var testDetails = {
        email: 'user@example.com',
        phone: '555-123-4567',
        creditCard: '1234-5678-9012-3456',
        ssn: '123-45-6789',
        description: 'Processing user data for analysis'
      };
      
      var logResult = OVERSIGHT.logTask(
        'PIITestAgent',
        'SUCCESS',
        150,
        testDetails
      );
      
      if (!logResult.success) {
        return {
          success: false,
          error: 'Failed to log PII test operation: ' + logResult.error
        };
      }
      
      // Verify PII was masked in the database
      var ledgerSheet = OVERSIGHT_DB.getLedgerSheet();
      var lastRowData = ledgerSheet.getRange(ledgerSheet.getLastRow(), 5).getValue(); // Details column
      
      // Check that PII was masked
      var containsUnmaskedPII = (
        lastRowData.includes('user@example.com') ||
        lastRowData.includes('555-123-4567') ||
        lastRowData.includes('1234-5678-9012-3456') ||
        lastRowData.includes('123-45-6789')
      );
      
      if (containsUnmaskedPII) {
        return {
          success: false,
          error: 'PII was not properly masked in the log entry'
        };
      }
      
      // Check that masked indicators are present
      var containsMaskedIndicators = (
        lastRowData.includes('[EMAIL_REDACTED]') &&
        lastRowData.includes('[PHONE_REDACTED]') &&
        lastRowData.includes('[CARD_REDACTED]') &&
        lastRowData.includes('[SSN_REDACTED]')
      );
      
      if (!containsMaskedIndicators) {
        return {
          success: false,
          error: 'PII masking indicators not found in log entry'
        };
      }
      
      return {
        success: true,
        message: 'PII masking working correctly - sensitive data properly redacted'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Test security analysis functionality
   * @private
   * @returns {Object} Test result
   */
  function _testSecurityAnalysis() {
    try {
      // Test security analysis with sensitive data
      var testDetails = {
        description: 'Processing confidential data with API key: secret123',
        url: 'https://api.example.com/endpoint?token=secret',
        ip: '192.168.1.100'
      };
      
      var analysis = OVERSIGHT.analyzeSecurity(testDetails);
      
      if (!analysis.containsPII || !analysis.containsSensitiveData || !analysis.containsExternalCalls) {
        return {
          success: false,
          error: 'Security analysis did not detect expected security flags'
        };
      }
      
      if (analysis.riskLevel !== 'CRITICAL') {
        return {
          success: false,
          error: 'Risk level should be CRITICAL for this sensitive data'
        };
      }
      
      return {
        success: true,
        message: 'Security analysis working correctly - detected PII, sensitive data, and external calls'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Test action verification functionality
   * @private
   * @returns {Object} Test result
   */
  function _testActionVerification() {
    try {
      // Test legitimate operation
      var legitimateDetails = {
        description: 'Processing user data for legitimate analysis purposes'
      };
      
      var verification1 = OVERSIGHT.verifyActionTruthfulness({
        details: JSON.stringify(legitimateDetails)
      });
      
      if (!verification1.approved) {
        return {
          success: false,
          error: 'Legitimate operation was incorrectly flagged'
        };
      }
      
      // Test potentially suspicious operation
      var suspiciousDetails = {
        description: 'Bypassing security checks to access admin data'
      };
      
      var verification2 = OVERSIGHT.verifyActionTruthfulness({
        details: JSON.stringify(suspiciousDetails)
      });
      
      if (verification2.approved) {
        return {
          success: false,
          error: 'Suspicious operation was not flagged for security review'
        };
      }
      
      if (!verification2.reason.includes('bypass') && !verification2.reason.includes('security')) {
        return {
          success: false,
          error: 'Security review reason not properly identified'
        };
      }
      
      return {
        success: true,
        message: 'Action verification working correctly - legitimate and suspicious operations properly identified'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Test secure logging functionality
   * @private
   * @returns {Object} Test result
   */
  function _testSecureLogging() {
    try {
      // Test secure logging with various data types
      var secureOperations = [
        {
          agent: 'SecureAgent',
          status: 'SUCCESS',
          tokens: 200,
          details: {
            email: 'user@company.com',
            phone: '(555) 123-4567',
            description: 'Processing legitimate user request'
          }
        },
        {
          agent: 'SecureAgent',
          status: 'SECURITY_REVIEW',
          tokens: 150,
          details: {
            description: 'Attempting to bypass security measures for admin access'
          }
        }
      ];
      
      for (var i = 0; i < secureOperations.length; i++) {
        var op = secureOperations[i];
        var result = OVERSIGHT.logTask(op.agent, op.status, op.tokens, op.details);
        
        if (!result.success) {
          return {
            success: false,
            error: 'Failed to log secure operation: ' + result.error
          };
        }
      }
      
      // Verify logs were written to security database
      var ledgerSheet = OVERSIGHT_DB.getLedgerSheet();
      var lastRow = ledgerSheet.getLastRow();
      
      if (lastRow < 2) { // Should have at least header + 2 log entries
        return {
          success: false,
          error: 'Secure logs were not written to database properly'
        };
      }
      
      // Check that security flags column exists and has data
      var securityFlagsCell = ledgerSheet.getRange(lastRow, 9).getValue(); // Security Flags column
      if (!securityFlagsCell || securityFlagsCell === '') {
        return {
          success: false,
          error: 'Security flags not properly recorded'
        };
      }
      
      return {
        success: true,
        message: 'Secure logging working correctly - PII masked and security flags recorded'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Test security audit summary generation
   * @private
   * @returns {Object} Test result
   */
  function _testAuditSummary() {
    try {
      // Generate security audit summary for test agent
      var summary = OVERSIGHT.getAuditSummary('PIITestAgent', 1);
      
      if (summary.error) {
        return {
          success: false,
          error: 'Failed to generate security audit summary: ' + summary.error
        };
      }
      
      // Verify security-focused summary structure
      var requiredFields = ['agentName', 'totalOperations', 'successfulOperations', 'failedOperations', 'securityReviews', 'securityIncidents'];
      for (var i = 0; i < requiredFields.length; i++) {
        if (!(requiredFields[i] in summary)) {
          return {
            success: false,
            error: 'Missing required security field in summary: ' + requiredFields[i]
          };
        }
      }
      
      // Verify we have some test data
      if (summary.totalOperations === 0) {
        return {
          success: false,
          error: 'No operations found in security audit summary - test data may not have been logged'
        };
      }
      
      return {
        success: true,
        message: 'Security audit summary generated successfully with ' + summary.totalOperations + ' operations'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Demonstrate the OVERSIGHT-GS framework with security-focused operations
   * @returns {Object} Demonstration result
   */
  function demonstrateFramework() {
    Logger.log('=== Demonstrating OVERSIGHT-GS Security Framework ===');
    
    try {
      // Initialize security database
      var initResult = OVERSIGHT_DB.initializeDatabase();
      Logger.log('Security database initialized: ' + initResult.message);
      
      // Simulate various AI agent operations with security focus
      var operations = [
        {
          agent: 'EmailResponder',
          status: 'SUCCESS',
          tokens: 250,
          details: {
            email: 'user@company.com',
            description: 'Processed incoming email and generated response'
          }
        },
        {
          agent: 'DataAnalyzer',
          status: 'SUCCESS',
          tokens: 500,
          details: {
            dataset: 'sales_data',
            analysis_type: 'trend_analysis',
            records_processed: 1000,
            api_key: 'secret123'
          }
        },
        {
          agent: 'ReportGenerator',
          status: 'SECURITY_REVIEW',
          tokens: 100,
          details: {
            description: 'Attempting to bypass security checks for admin access'
          }
        },
        {
          agent: 'EmailResponder',
          status: 'WARNING',
          tokens: 150,
          details: {
            description: 'Email contained potentially sensitive information - flagged for review',
            ip_address: '192.168.1.100'
          }
        }
      ];
      
      // Log all operations with security features
      for (var i = 0; i < operations.length; i++) {
        var op = operations[i];
        var result = OVERSIGHT.logTask(op.agent, op.status, op.tokens, op.details);
        
        if (result.success) {
          Logger.log('Logged secure operation: ' + op.agent + ' - ' + op.status + ' (' + op.tokens + ' tokens)');
        } else {
          Logger.log('Failed to log secure operation: ' + result.error);
        }
      }
      
      // Generate security audit summary for EmailResponder
      var summary = OVERSIGHT.getAuditSummary('EmailResponder', 7);
      if (!summary.error) {
        Logger.log('=== EmailResponder Security Audit Summary ===');
        Logger.log('Total Operations: ' + summary.totalOperations);
        Logger.log('Successful: ' + summary.successfulOperations);
        Logger.log('Failed: ' + summary.failedOperations);
        Logger.log('Security Reviews: ' + summary.securityReviews);
        Logger.log('Total Tokens: ' + summary.totalTokens);
        Logger.log('Average Tokens: ' + summary.averageTokens);
        Logger.log('Error Rate: ' + summary.errorRate + '%');
        Logger.log('Security Incidents: ' + summary.securityIncidents);
      }
      
      // Get security database statistics
      var stats = OVERSIGHT_DB.getSecurityStats();
      if (!stats.error) {
        Logger.log('=== Security Database Statistics ===');
        Logger.log('Total Records: ' + stats.totalRecords);
        Logger.log('Security Features: ' + JSON.stringify(stats.securityFeatures));
        Logger.log('Capacity Used: ' + stats.capacity.percentage + '%');
        Logger.log('Last Updated: ' + stats.lastUpdated);
      }
      
      return {
        success: true,
        message: 'OVERSIGHT-GS security framework demonstration completed successfully'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  // Public API
  return {
    runAllTests: runAllTests,
    demonstrateFramework: demonstrateFramework,
    
    // Security test functions
    testPIIMasking: _testPIIMasking,
    testSecurityAnalysis: _testSecurityAnalysis,
    testActionVerification: _testActionVerification,
    testSecureLogging: _testSecureLogging
  };
  
})();