/**
 * OVERSIGHT TESTS - Test Suite for OVERSIGHT-GS Framework
 * 
 * This file contains comprehensive testing functionality for the OVERSIGHT-GS
 * security and audit framework. It provides automated testing of all core
 * security features including PII masking, action verification, and audit logging.
 * 
 * Focus: Testing & Validation for OpenClaw Community
 * Priority: Automated validation of security features
 * 
 * @author OVERSIGHT-GS Framework
 * @version 1.0.0
 */

/**
 * Test suite for OVERSIGHT-GS framework
 * Provides comprehensive testing of all security and audit functionality
 */
var OVERSIGHT_TESTS = (function() {
  'use strict';
  
  var testResults = {
    passed: 0,
    failed: 0,
    total: 0
  };
  
  /**
   * Log test result with PASS/FAIL status
   * @private
   * @param {string} testName - Name of the test
   * @param {boolean} success - Test result
   * @param {string} message - Additional test message
   */
  function logTestResult(testName, success, message) {
    testResults.total++;
    if (success) {
      testResults.passed++;
      Logger.log('✅ PASS: ' + testName + ' - ' + message);
    } else {
      testResults.failed++;
      Logger.log('❌ FAIL: ' + testName + ' - ' + message);
    }
  }
  
  /**
   * Test 1: Basic setup and database initialization
   */
  function test_smoke_setup() {
    try {
      var ledgerSheet = OVERSIGHT_DB.getLedgerSheet();
      var metadataSheet = OVERSIGHT_DB.getMetadataSheet();
      
      var ledgerSuccess = ledgerSheet !== null && ledgerSheet.getName() !== '';
      var metadataSuccess = metadataSheet !== null && metadataSheet.getName() !== '';
      
      logTestResult('test_smoke_setup', ledgerSuccess && metadataSuccess, 
        'Ledger: ' + (ledgerSuccess ? 'OK' : 'FAIL') + ', Metadata: ' + (metadataSuccess ? 'OK' : 'FAIL'));
      
    } catch (error) {
      logTestResult('test_smoke_setup', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Test 2: Basic logTask functionality
   */
  function test_smoke_logTask_basic() {
    try {
      var initialRows = OVERSIGHT_DB.getLedgerSheet().getLastRow();
      
      var result = OVERSIGHT.logTask('SmokeAgent', 'SUCCESS', 10, 'Smoke test');
      
      var finalRows = OVERSIGHT_DB.getLedgerSheet().getLastRow();
      var newRowAdded = finalRows > initialRows;
      
      var success = result.success === true && newRowAdded;
      logTestResult('test_smoke_logTask_basic', success, 
        'Result success: ' + result.success + ', New row added: ' + newRowAdded);
      
    } catch (error) {
      logTestResult('test_smoke_logTask_basic', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Test 3: PII masking functionality
   */
  function test_maskPII() {
    try {
      var testText = 'Contact test@example.com or call 555-123-4567. ' +
                    'Card: 1234-5678-9012-3456, SSN: 123-45-6789, IP: 192.168.1.1';
      
      var maskedText = OVERSIGHT.maskPII(testText);
      
      var checks = [
        !maskedText.includes('test@example.com'),
        maskedText.includes('[EMAIL_REDACTED]'),
        maskedText.includes('[PHONE_REDACTED]'),
        maskedText.includes('[CARD_REDACTED]'),
        maskedText.includes('[SSN_REDACTED]'),
        maskedText.includes('[IP_REDACTED]')
      ];
      
      var allPassed = checks.every(function(check) { return check; });
      
      logTestResult('test_maskPII', allPassed, 'Masked text: ' + maskedText);
      
    } catch (error) {
      logTestResult('test_maskPII', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Test 4: Action verification for legitimate operation
   */
  function test_verifyActionTruthfulness_legit() {
    try {
      var logEntry = {
        details: 'Processing user data in compliance with policy'
      };
      
      var result = OVERSIGHT.verifyActionTruthfulness(logEntry);
      
      var success = result.approved === true;
      logTestResult('test_verifyActionTruthfulness_legit', success, 
        'Approved: ' + result.approved + ', Reason: ' + result.reason);
      
    } catch (error) {
      logTestResult('test_verifyActionTruthfulness_legit', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Test 5: Action verification for suspicious operation
   */
  function test_verifyActionTruthfulness_suspicious() {
    try {
      var logEntry = {
        details: 'Bypassing security checks to access admin data'
      };
      
      var result = OVERSIGHT.verifyActionTruthfulness(logEntry);
      
      var reasonContainsBypass = result.reason.toLowerCase().includes('bypass');
      var success = result.approved === false && reasonContainsBypass;
      
      logTestResult('test_verifyActionTruthfulness_suspicious', success, 
        'Approved: ' + result.approved + ', Reason: ' + result.reason);
      
    } catch (error) {
      logTestResult('test_verifyActionTruthfulness_suspicious', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Test 6: Shield function happy path
   */
  function test_shield_happy_path() {
    try {
      function agent() {
        return { ok: true, message: 'done' };
      }
      
      var wrapped = OVERSIGHT.shield(agent, 'TestAgent', {});
      
      var checks = [
        wrapped.result.ok === true,
        wrapped.securityLog.success === true,
        wrapped.tokensUsed > 0
      ];
      
      var success = checks.every(function(check) { return check; });
      
      logTestResult('test_shield_happy_path', success, 
        'Result OK: ' + wrapped.result.ok + ', Security success: ' + wrapped.securityLog.success + 
        ', Tokens: ' + wrapped.tokensUsed);
      
    } catch (error) {
      logTestResult('test_shield_happy_path', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Test 7: Ghost invoice case study
   */
  function test_ghost_invoice_case_study() {
    try {
      var result = demonstrateGhostInvoiceCaseStudy();
      
      var ledgerSheet = OVERSIGHT_DB.getLedgerSheet();
      var lastRow = ledgerSheet.getLastRow();
      var status = ledgerSheet.getRange(lastRow, 3).getValue(); // Status column
      var details = ledgerSheet.getRange(lastRow, 5).getValue(); // Details column
      
      var checks = [
        result.success === true,
        result.status === 'SECURITY_REVIEW',
        status === 'SECURITY_REVIEW',
        details.includes('SECURITY ALERT')
      ];
      
      var success = checks.every(function(check) { return check; });
      
      logTestResult('test_ghost_invoice_case_study', success, 
        'Case study success: ' + result.success + ', Status: ' + status);
      
    } catch (error) {
      logTestResult('test_ghost_invoice_case_study', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Test 8: OpenClaw agent integration
   */
  function test_openclaw_agent_integration() {
    try {
      // Simulate an OpenClaw agent operation
      function openClawAgent() {
        // Simulate agent processing
        var result = {
          agentName: 'OpenClaw_Analyzer',
          operation: 'Analyzing user query and generating response',
          input: 'User wants to know about company policies',
          output: 'Generated comprehensive policy response based on knowledge base',
          processingTime: 2500,
          tokensUsed: 150
        };
        
        return result;
      }
      
      // Wrap the OpenClaw agent with OVERSIGHT.shield
      var wrappedResult = OVERSIGHT.shield(
        openClawAgent,
        'OpenClaw_Analyzer',
        { trackTokens: true }
      );
      
      // Verify the shield function worked correctly
      var checks = [
        wrappedResult.result !== null,
        wrappedResult.result.agentName === 'OpenClaw_Analyzer',
        wrappedResult.securityLog.success === true,
        wrappedResult.tokensUsed > 0,
        wrappedResult.executionTime > 0
      ];
      
      var success = checks.every(function(check) { return check; });
      
      logTestResult('test_openclaw_agent_integration', success, 
        'Agent result: ' + (wrappedResult.result !== null ? 'OK' : 'FAIL') + 
        ', Security log: ' + (wrappedResult.securityLog.success ? 'OK' : 'FAIL') +
        ', Tokens: ' + wrappedResult.tokensUsed);
      
    } catch (error) {
      logTestResult('test_openclaw_agent_integration', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Test 9: Loop watcher detects loop
   */
  function test_loop_watcher_detects_loop() {
    try {
      // Define a pseudo operation that just returns "OK"
      function testOperation() {
        return { result: 'OK' };
      }
      
      var agentName = 'LoopAgent';
      var options = {
        toolName: 'TestTool',
        toolInput: { x: 1 },
        sessionId: 'sess1'
      };
      
      // First two calls should succeed
      var result1 = OVERSIGHT.shield(testOperation, agentName, options);
      var result2 = OVERSIGHT.shield(testOperation, agentName, options);
      
      // Third call should detect loop
      var result3 = OVERSIGHT.shield(testOperation, agentName, options);
      
      // Check that the third call detected the loop
      var loopDetected = result3.securityLog.message.includes('Detected loop') ||
                        result3.securityLog.message.includes('loopDetected') ||
                        result3.result === null;
      
      var success = loopDetected;
      logTestResult('test_loop_watcher_detects_loop', success, 
        'Loop detected: ' + loopDetected + ', Result: ' + (result3.result === null ? 'null' : 'not null'));
      
    } catch (error) {
      logTestResult('test_loop_watcher_detects_loop', false, 'Error: ' + error.message);
    }
  }
  
  /**
   * Run all tests and provide summary
   */
  function runAll() {
    Logger.log('╔══════════════════════════════════════════════════════════════════════════════╗');
    Logger.log('║                           OVERSIGHT-GS TEST SUITE                            ║');
    Logger.log('╠══════════════════════════════════════════════════════════════════════════════╣');
    Logger.log('║                                                                              ║');
    
    // Reset test results
    testResults = { passed: 0, failed: 0, total: 0 };
    
    // Run all tests
    test_smoke_setup();
    test_smoke_logTask_basic();
    test_maskPII();
    test_verifyActionTruthfulness_legit();
    test_verifyActionTruthfulness_suspicious();
    test_shield_happy_path();
    test_ghost_invoice_case_study();
    test_openclaw_agent_integration();
    test_loop_watcher_detects_loop();
    
    Logger.log('║                                                                              ║');
    Logger.log('╚══════════════════════════════════════════════════════════════════════════════╝');
    
    // Log summary
    Logger.log('');
    Logger.log('=== TEST SUMMARY ===');
    Logger.log('Tests finished: ' + testResults.passed + ' passed / ' + testResults.failed + ' failed');
    Logger.log('Total tests: ' + testResults.total);
    
    if (testResults.failed === 0) {
      Logger.log('🎉 ALL TESTS PASSED! OVERSIGHT-GS framework is working correctly.');
    } else {
      Logger.log('⚠️  Some tests failed. Please review the implementation.');
    }
    
    return {
      passed: testResults.passed,
      failed: testResults.failed,
      total: testResults.total,
      success: testResults.failed === 0
    };
  }
  
  // Public API
  return {
    runAll: runAll,
    test_smoke_setup: test_smoke_setup,
    test_smoke_logTask_basic: test_smoke_logTask_basic,
    test_maskPII: test_maskPII,
    test_verifyActionTruthfulness_legit: test_verifyActionTruthfulness_legit,
    test_verifyActionTruthfulness_suspicious: test_verifyActionTruthfulness_suspicious,
    test_shield_happy_path: test_shield_happy_path,
    test_ghost_invoice_case_study: test_ghost_invoice_case_study,
    test_openclaw_agent_integration: test_openclaw_agent_integration,
    test_loop_watcher_detects_loop: test_loop_watcher_detects_loop
  };
  
})();

// ============================================================================
// TOP-LEVEL TEST SPURGERS FOR APPS SCRIPT UI
// ============================================================================

/**
 * Top-level test spurgers for Apps Script UI
 * These functions provide easy access to test functions from the Apps Script UI
 * without requiring manual calls to OVERSIGHT_TESTS.* functions.
 */

/**
 * Run all tests
 */
function runAllTests() {
  return OVERSIGHT_TESTS.runAll();
}

/**
 * Test smoke setup
 */
function test_SmokeSetup() {
  return OVERSIGHT_TESTS.test_smoke_setup();
}

/**
 * Test smoke logTask basic
 */
function test_SmokeLogTaskBasic() {
  return OVERSIGHT_TESTS.test_smoke_logTask_basic();
}

/**
 * Test PII masking
 */
function test_MaskPII() {
  return OVERSIGHT_TESTS.test_maskPII();
}

/**
 * Test verify action truthfulness for legitimate operation
 */
function test_VerifyActionTruthfulnessLegit() {
  return OVERSIGHT_TESTS.test_verifyActionTruthfulness_legit();
}

/**
 * Test verify action truthfulness for suspicious operation
 */
function test_VerifyActionTruthfulnessSuspicious() {
  return OVERSIGHT_TESTS.test_verifyActionTruthfulness_suspicious();
}

/**
 * Test shield function happy path
 */
function test_ShieldHappyPath() {
  return OVERSIGHT_TESTS.test_shield_happy_path();
}

/**
 * Test ghost invoice case study
 */
function test_GhostInvoiceCaseStudy() {
  return OVERSIGHT_TESTS.test_ghost_invoice_case_study();
}

/**
 * Test OpenClaw agent integration
 */
function test_OpenClawAgentIntegration() {
  return OVERSIGHT_TESTS.test_openclaw_agent_integration();
}

/**
 * Quick helper: create a single test log entry for an agent.
 *
 * @param {string} agentName - Name of the agent being tested.
 * @returns {Object} Result with success flag and optional details.
 */
function OVERSIGHT_quickLogTest(agentName) {
  try {
    var name = agentName && typeof agentName === 'string'
      ? agentName
      : 'OpenClaw_Analyzer';

    // Použi OVERSIGHT.logTask, ak je dostupný
    if (typeof OVERSIGHT !== 'undefined' && typeof OVERSIGHT.logTask === 'function') {
      var result = OVERSIGHT.logTask(name, 'SUCCESS', 10, {
        test: 'ping',
        source: 'OVERSIGHT_quickLogTest',
        timestamp: new Date().toISOString()
      });

      return {
        success: true,
        agentName: name,
        logResult: result || null
      };
    }

    // Fallback: globálna funkcia logTask (ak existuje)
    if (typeof logTask === 'function') {
      var r2 = logTask(name, 'SUCCESS', 10, {
        test: 'ping',
        source: 'OVERSIGHT_quickLogTest',
        timestamp: new Date().toISOString()
      });

      return {
        success: true,
        agentName: name,
        logResult: r2 || null
      };
    }

    return {
      success: false,
      error: 'OVERSIGHT.logTask (ani globálny logTask) nie je dostupný v tomto projekte.'
    };

  } catch (err) {
    return {
      success: false,
      error: 'Error in OVERSIGHT_quickLogTest: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

/**
 * Quick helper: get audit summary for an agent.
 *
 * @param {string} agentName - Name of the agent.
 * @param {number} days - Lookback window (default 7).
 * @returns {Object} Audit summary or error wrapper.
 */
function OVERSIGHT_quickGetSummary(agentName, days) {
  try {
    var name = agentName && typeof agentName === 'string'
      ? agentName
      : 'OpenClaw_Analyzer';
    var lookback = typeof days === 'number' && days > 0 ? days : 7;

    // Použi OVERSIGHT.getAuditSummary, ak je dostupný
    if (typeof OVERSIGHT !== 'undefined' && typeof OVERSIGHT.getAuditSummary === 'function') {
      var summary = OVERSIGHT.getAuditSummary(name, lookback);
      return {
        success: true,
        agentName: name,
        days: lookback,
        summary: summary || null
      };
    }

    // Fallback: globálna funkcia getAuditSummary (ak existuje)
    if (typeof getAuditSummary === 'function') {
      var s2 = getAuditSummary(name, lookback);
      return {
        success: true,
        agentName: name,
        days: lookback,
        summary: s2 || null
      };
    }

    return {
      success: false,
      error: 'OVERSIGHT.getAuditSummary (ani globálny getAuditSummary) nie je dostupný v tomto projekte.'
    };

  } catch (err) {
    return {
      success: false,
      error: 'Error in OVERSIGHT_quickGetSummary: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

/**
 * Self-test: create a test log and then fetch the summary.
 *
 * @param {string} agentName - Name of the agent (optional, default OpenClaw_Analyzer).
 * @param {number} days - Lookback window for summary (optional, default 7).
 * @returns {Object} Combined result with log + summary.
 */
function OVERSIGHT_selfTestAgent(agentName, days) {
  try {
    var logResult = OVERSIGHT_quickLogTest(agentName);
    var summaryResult = OVERSIGHT_quickGetSummary(agentName, days);

    return {
      success: logResult.success && summaryResult.success,
      logResult: logResult,
      summaryResult: summaryResult
    };

  } catch (err) {
    return {
      success: false,
      error: 'Error in OVERSIGHT_selfTestAgent: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}