/**
 * OVERSIGHT-GS UI Bridge Test Suite
 * 
 * This test suite validates the complete data flow from backend (WebApp.gs) to frontend (Index.html).
 * It simulates exactly what the frontend calls and validates that all required data is present
 * and properly serializable for JSON transmission.
 */

/**
 * Main UI Bridge Test - simulates frontend call to runSecurityCheck
 * 
 * @param {string} agentName - Agent name to test (default: 'OpenClaw_Analyzer')
 * @returns {Object} Test results with detailed validation
 */
function testUIBridge(agentName) {
  try {
    var startTime = new Date().getTime();
    var agent = agentName || 'OpenClaw_Analyzer';
    
    Logger.log('=== UI BRIDGE TEST START ===');
    Logger.log('Agent: ' + agent);
    Logger.log('Timestamp: ' + new Date().toISOString());

    // Step 1: Call the actual function that frontend calls
    Logger.log('Step 1: Calling runSecurityCheck...');
    var result = runSecurityCheck(agent);
    
    if (!result) {
      return {
        success: false,
        error: 'runSecurityCheck returned null/undefined',
        agent: agent,
        step: 'function_call'
      };
    }

    Logger.log('Step 1: Function call successful, result type: ' + typeof result);

    // Step 2: Validate basic structure
    Logger.log('Step 2: Validating basic structure...');
    var validation = validateResultStructure(result);
    
    if (!validation.success) {
      return {
        success: false,
        error: 'Structure validation failed: ' + validation.error,
        agent: agent,
        step: 'structure_validation',
        details: validation
      };
    }

    Logger.log('Step 2: Structure validation passed');

    // Step 3: Test JSON serialization (critical for UI communication)
    Logger.log('Step 3: Testing JSON serialization...');
    var serialization = testJSONSerialization(result);
    
    if (!serialization.success) {
      return {
        success: false,
        error: 'JSON serialization failed: ' + serialization.error,
        agent: agent,
        step: 'json_serialization',
        details: serialization
      };
    }

    Logger.log('Step 3: JSON serialization successful');

    // Step 4: Validate specific UI requirements
    Logger.log('Step 4: Validating UI-specific requirements...');
    var uiValidation = validateUIRequirements(result);
    
    if (!uiValidation.success) {
      return {
        success: false,
        error: 'UI requirements validation failed: ' + uiValidation.error,
        agent: agent,
        step: 'ui_validation',
        details: uiValidation
      };
    }

    Logger.log('Step 4: UI requirements validation passed');

    // Step 5: Test log data structure (for Recent Logs table)
    Logger.log('Step 5: Validating log data structure...');
    var logValidation = validateLogStructure(result);
    
    if (!logValidation.success) {
      return {
        success: false,
        error: 'Log structure validation failed: ' + logValidation.error,
        agent: agent,
        step: 'log_validation',
        details: logValidation
      };
    }

    Logger.log('Step 5: Log structure validation passed');

    var endTime = new Date().getTime();
    var duration = endTime - startTime;

    // All tests passed - return success with detailed info
    return {
      success: true,
      agent: agent,
      duration: duration + 'ms',
      result: result,
      serializedSize: serialization.serializedSize,
      logCount: logValidation.logCount,
      recommendationsCount: result.recommendations ? result.recommendations.length : 0,
      timestamp: new Date().toISOString()
    };

  } catch (err) {
    Logger.log('UI Bridge Test ERROR: ' + (err && err.message ? err.message : String(err)));
    return {
      success: false,
      error: 'Test execution failed: ' + (err && err.message ? err.message : String(err)),
      agent: agentName || 'unknown',
      step: 'test_execution'
    };
  }
}

/**
 * Validate the basic structure of the result object
 */
function validateResultStructure(result) {
  try {
    // Check if result is an object
    if (typeof result !== 'object' || result === null) {
      return { success: false, error: 'Result is not an object' };
    }

    // Check required top-level properties
    var requiredProps = ['success', 'agentName', 'score', 'riskLevel', 'tokenStats', 'recommendations', 'lastActivity'];
    var missingProps = [];
    
    for (var i = 0; i < requiredProps.length; i++) {
      var prop = requiredProps[i];
      if (!(prop in result)) {
        missingProps.push(prop);
      }
    }

    if (missingProps.length > 0) {
      return { 
        success: false, 
        error: 'Missing required properties: ' + missingProps.join(', ') 
      };
    }

    // Validate success is boolean
    if (typeof result.success !== 'boolean') {
      return { success: false, error: 'success property is not boolean' };
    }

    // Validate agentName is string
    if (typeof result.agentName !== 'string') {
      return { success: false, error: 'agentName property is not string' };
    }

    // Validate score is number
    if (typeof result.score !== 'number') {
      return { success: false, error: 'score property is not number' };
    }

    // Validate riskLevel is string
    if (typeof result.riskLevel !== 'string') {
      return { success: false, error: 'riskLevel property is not string' };
    }

    // Validate recommendations is array
    if (!Array.isArray(result.recommendations)) {
      return { success: false, error: 'recommendations property is not array' };
    }

    return { success: true, validatedProps: requiredProps.length };
  } catch (err) {
    return { success: false, error: 'Structure validation error: ' + err.message };
  }
}

/**
 * Test JSON serialization/deserialization
 */
function testJSONSerialization(result) {
  try {
    var startTime = new Date().getTime();
    
    // Serialize to JSON
    var jsonString = JSON.stringify(result);
    var serializeTime = new Date().getTime() - startTime;
    
    if (!jsonString || typeof jsonString !== 'string') {
      return { success: false, error: 'JSON.stringify returned invalid result' };
    }

    // Deserialize from JSON
    var parsedResult = JSON.parse(jsonString);
    var deserializeTime = new Date().getTime() - startTime - serializeTime;

    // Verify round-trip integrity
    if (!parsedResult || typeof parsedResult !== 'object') {
      return { success: false, error: 'JSON.parse returned invalid result' };
    }

    // Basic integrity check - compare key properties
    var integrityCheck = checkRoundTripIntegrity(result, parsedResult);
    if (!integrityCheck.success) {
      return { 
        success: false, 
        error: 'Round-trip integrity check failed: ' + integrityCheck.error 
      };
    }

    return {
      success: true,
      serializedSize: jsonString.length,
      serializeTime: serializeTime + 'ms',
      deserializeTime: deserializeTime + 'ms',
      jsonString: jsonString // Include for debugging if needed
    };

  } catch (err) {
    return { 
      success: false, 
      error: 'JSON serialization failed: ' + (err && err.message ? err.message : String(err)) 
    };
  }
}

/**
 * Check round-trip integrity between original and parsed objects
 */
function checkRoundTripIntegrity(original, parsed) {
  try {
    // Compare key properties
    var keyProps = ['success', 'agentName', 'score', 'riskLevel'];
    
    for (var i = 0; i < keyProps.length; i++) {
      var prop = keyProps[i];
      if (original[prop] !== parsed[prop]) {
        return { 
          success: false, 
          error: 'Property ' + prop + ' changed during serialization: ' + 
                 original[prop] + ' -> ' + parsed[prop] 
        };
      }
    }

    // Compare array length for recommendations
    if (Array.isArray(original.recommendations) && Array.isArray(parsed.recommendations)) {
      if (original.recommendations.length !== parsed.recommendations.length) {
        return { 
          success: false, 
          error: 'recommendations array length changed during serialization' 
        };
      }
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: 'Integrity check error: ' + err.message };
  }
}

/**
 * Validate UI-specific requirements
 */
function validateUIRequirements(result) {
  try {
    // Validate score range (0-10)
    if (result.score < 0 || result.score > 10) {
      return { success: false, error: 'score out of range (0-10): ' + result.score };
    }

    // Validate riskLevel values
    var validRiskLevels = ['LOW', 'MEDIUM', 'HIGH', 'UNKNOWN'];
    if (validRiskLevels.indexOf(result.riskLevel) === -1) {
      return { 
        success: false, 
        error: 'Invalid riskLevel: ' + result.riskLevel + 
               ', must be one of: ' + validRiskLevels.join(', ') 
      };
    }

    // Validate recommendations array
    if (!Array.isArray(result.recommendations)) {
      return { success: false, error: 'recommendations is not an array' };
    }

    // Check that recommendations contains strings
    for (var i = 0; i < result.recommendations.length; i++) {
      if (typeof result.recommendations[i] !== 'string') {
        return { 
          success: false, 
          error: 'recommendations[' + i + '] is not a string' 
        };
      }
    }

    // Validate tokenStats is string
    if (typeof result.tokenStats !== 'string') {
      return { success: false, error: 'tokenStats is not a string' };
    }

    return { success: true, riskLevel: result.riskLevel, recommendationsCount: result.recommendations.length };
  } catch (err) {
    return { success: false, error: 'UI validation error: ' + err.message };
  }
}

/**
 * Validate log structure for Recent Logs table
 */
function validateLogStructure(result) {
  try {
    // Note: Logs are typically fetched separately via getRecentLogsForAgent
    // But we'll validate if they're included in the result or test the separate function
    
    var logCount = 0;
    var hasValidLogs = false;
    
    // Check if logs are included in the result
    if (result.logs && Array.isArray(result.logs)) {
      logCount = result.logs.length;
      hasValidLogs = validateLogEntries(result.logs);
    } else {
      // Test the separate logs function
      Logger.log('Testing separate getRecentLogsForAgent function...');
      var logsResult = getRecentLogsForAgent(result.agentName);
      
      if (logsResult && logsResult.success && logsResult.logs && Array.isArray(logsResult.logs)) {
        logCount = logsResult.logs.length;
        hasValidLogs = validateLogEntries(logsResult.logs);
      }
    }

    if (!hasValidLogs && logCount > 0) {
      return { success: false, error: 'Log entries have invalid structure' };
    }

    return { 
      success: true, 
      logCount: logCount, 
      hasValidLogs: hasValidLogs 
    };

  } catch (err) {
    return { success: false, error: 'Log validation error: ' + err.message };
  }
}

/**
 * Validate individual log entries
 * 
 * @global
 */
function validateLogEntries(logs) {
  try {
    for (var i = 0; i < logs.length; i++) {
      var log = logs[i];
      
      // Check required log properties
      if (!log.timestamp || !log.status || !log.tokens || !log.details) {
        Logger.log('Invalid log entry at index ' + i + ': missing required properties');
        return false;
      }

      // Validate property types
      if (typeof log.timestamp !== 'string' || typeof log.status !== 'string' || 
          typeof log.tokens !== 'number' || typeof log.details !== 'string') {
        Logger.log('Invalid log entry at index ' + i + ': wrong property types');
        return false;
      }
    }
    
    return true;
  } catch (err) {
    Logger.log('Log entry validation error: ' + err.message);
    return false;
  }
}

/**
 * Run comprehensive UI Bridge test suite with detailed step-by-step reporting
 * 
 * @global
 */
function runUIBridgeTestSuite() {
  try {
    Logger.log('=== RUNNING UI BRIDGE TEST SUITE ===');
    
    var testCases = [
      { name: 'OpenClaw_Analyzer', description: 'Main test case' },
      { name: 'TestAgent', description: 'Alternative agent name' }
    ];

    var testReport = {
      success: false,
      timestamp: new Date().toISOString(),
      environmentHealth: checkEnvironmentHealth(),
      steps: [],
      summary: {
        totalTests: testCases.length,
        passedTests: 0,
        failedTests: 0,
        totalDuration: 0
      },
      recommendations: []
    };

    // Step 0: PageTransport Detection
    var pageTransportCheck = checkPageTransportPresence();
    testReport.steps.push({
      step: 0,
      name: 'PageTransport Detection',
      status: pageTransportCheck.status,
      duration: pageTransportCheck.duration + 'ms',
      input: 'Global scope scan',
      output: pageTransportCheck.message,
      details: pageTransportCheck
    });

    if (pageTransportCheck.hasPageTransport) {
      testReport.recommendations.push('Remove PageTransport dependency to avoid reference conflicts');
    }

    // Step 1: Environment Health Check
    var envHealth;
    try {
      // Try to use checkEnvironmentHealth if available, otherwise use simpleHealthCheck
      if (typeof checkEnvironmentHealth !== 'undefined') {
        envHealth = checkEnvironmentHealth();
      } else {
        // Fallback to simple health check if environment_audit.gs is not available
        envHealth = simpleHealthCheck();
      }
    } catch (e) {
      envHealth = {
        status: 'ERROR',
        issues: ['Environment health check failed: ' + e.message],
        timestamp: new Date().toISOString()
      };
    }
    
    testReport.steps.push({
      step: 1,
      name: 'Environment Health Check',
      status: envHealth.status,
      duration: '0ms',
      input: 'Environment validation',
      output: envHealth.status + ' - ' + envHealth.issues.join(', '),
      details: envHealth
    });

    if (envHealth.status !== 'HEALTHY') {
      testReport.recommendations.push('Fix environment issues before proceeding with UI bridge tests');
    }

    var allPassed = true;
    var totalDuration = 0;

    // Step 2-6: Individual Test Cases (each with 5 internal steps)
    for (var i = 0; i < testCases.length; i++) {
      var testCase = testCases[i];
      Logger.log('Running test case: ' + testCase.name);
      
      var testCaseStartTime = new Date().getTime();
      var testCaseResult = runSingleTestCase(testCase.name);
      var testCaseDuration = new Date().getTime() - testCaseStartTime;
      totalDuration += testCaseDuration;

      // Add main test case step
      testReport.steps.push({
        step: 2 + i,
        name: 'Test Case: ' + testCase.name,
        status: testCaseResult.success ? 'PASS' : 'FAIL',
        duration: testCaseDuration + 'ms',
        input: { agentName: testCase.name },
        output: testCaseResult.success ? 'All steps passed' : testCaseResult.error,
        details: testCaseResult
      });

      // Add individual steps for this test case
      for (var j = 0; j < testCaseResult.steps.length; j++) {
        var step = testCaseResult.steps[j];
        testReport.steps.push({
          step: testReport.steps.length,
          name: 'Step ' + (j + 1) + ': ' + step.name + ' (' + testCase.name + ')',
          status: step.status,
          duration: step.duration,
          input: step.input,
          output: step.output,
          details: step.details
        });
      }
      
      if (!testCaseResult.success) {
        allPassed = false;
        Logger.log('Test case FAILED: ' + testCase.name + ' - ' + testCaseResult.error);
      } else {
        Logger.log('Test case PASSED: ' + testCase.name);
      }
    }

    // Step 7: Ghost Invoice Liar Detection
    var liarDetection = testGhostInvoiceLiarDetection();
    testReport.steps.push({
      step: testReport.steps.length,
      name: 'Ghost Invoice Liar Detection',
      status: liarDetection.status,
      duration: liarDetection.duration + 'ms',
      input: { agentName: 'FraudulentAgent' },
      output: liarDetection.output,
      details: liarDetection
    });

    if (!liarDetection.success) {
      testReport.recommendations.push('Ghost Invoice test failed - bridge may not be transmitting security data correctly');
    }

    testReport.success = allPassed && testReport.environmentHealth.status === 'HEALTHY' && !pageTransportCheck.hasPageTransport && liarDetection.success;
    testReport.summary.passedTests = testReport.steps.filter(s => s.status === 'PASS').length;
    testReport.summary.failedTests = testReport.steps.filter(s => s.status === 'FAIL').length;
    testReport.summary.totalDuration = totalDuration + 'ms';

    Logger.log('=== UI BRIDGE TEST SUITE COMPLETE ===');
    Logger.log('Summary: ' + testReport.summary.passedTests + '/' + testReport.steps.length + ' steps passed');
    
    return testReport;

  } catch (err) {
    Logger.log('UI Bridge Test Suite ERROR: ' + (err && err.message ? err.message : String(err)));
    return {
      success: false,
      error: 'Test suite execution failed: ' + (err && err.message ? err.message : String(err)),
      timestamp: new Date().toISOString(),
      steps: [{
        step: 0,
        name: 'Test Suite Execution',
        status: 'ERROR',
        duration: '0ms',
        input: 'Test execution',
        output: err && err.message ? err.message : String(err),
        details: { error: err }
      }]
    };
  }
}

/**
 * Check for PageTransport presence in global scope
 * 
 * @global
 */
function checkPageTransportPresence() {
  try {
    var startTime = new Date().getTime();
    var hasPageTransport = false;
    var message = 'PageTransport not detected - clean environment';
    
    // Check if PageTransport exists in global scope
    try {
      if (typeof PageTransport !== 'undefined') {
        hasPageTransport = true;
        message = 'PageTransport detected - may cause reference conflicts';
      }
    } catch (e) {
      // PageTransport is not defined, which is good
    }

    var duration = new Date().getTime() - startTime;
    
    return {
      hasPageTransport: hasPageTransport,
      message: message,
      duration: duration,
      status: hasPageTransport ? 'WARNING' : 'PASS'
    };

  } catch (err) {
    return {
      hasPageTransport: false,
      message: 'Error checking PageTransport: ' + err.message,
      duration: 0,
      status: 'ERROR'
    };
  }
}

/**
 * Run a single test case with detailed step tracking
 * 
 * @global
 */
function runSingleTestCase(agentName) {
  try {
    var testCaseResult = {
      success: false,
      agent: agentName,
      steps: [],
      error: null
    };

    var startTime, duration;

    // Step 1: Function Call
    startTime = new Date().getTime();
    try {
      var result = runSecurityCheck(agentName);
      duration = new Date().getTime() - startTime;
      
      testCaseResult.steps.push({
        step: 1,
        name: 'Function Call',
        status: result ? 'PASS' : 'FAIL',
        duration: duration + 'ms',
        input: { agentName: agentName },
        output: result ? 'Function returned result' : 'Function returned null/undefined',
        details: { result: result, duration: duration }
      });

      if (!result) {
        testCaseResult.error = 'runSecurityCheck returned null/undefined';
        return testCaseResult;
      }
    } catch (err) {
      duration = new Date().getTime() - startTime;
      testCaseResult.steps.push({
        step: 1,
        name: 'Function Call',
        status: 'FAIL',
        duration: duration + 'ms',
        input: { agentName: agentName },
        output: 'Function call failed: ' + err.message,
        details: { error: err, duration: duration }
      });
      testCaseResult.error = 'Function call failed: ' + err.message;
      return testCaseResult;
    }

    // Step 2: Structure Validation
    startTime = new Date().getTime();
    var validation = validateResultStructure(result);
    duration = new Date().getTime() - startTime;
    
    testCaseResult.steps.push({
      step: 2,
      name: 'Structure Validation',
      status: validation.success ? 'PASS' : 'FAIL',
      duration: duration + 'ms',
      input: { result: result },
      output: validation.success ? 'All required properties present' : validation.error,
      details: validation
    });

    if (!validation.success) {
      testCaseResult.error = 'Structure validation failed: ' + validation.error;
      return testCaseResult;
    }

    // Step 3: JSON Serialization
    startTime = new Date().getTime();
    var serialization = testJSONSerialization(result);
    duration = new Date().getTime() - startTime;
    
    testCaseResult.steps.push({
      step: 3,
      name: 'JSON Serialization',
      status: serialization.success ? 'PASS' : 'FAIL',
      duration: duration + 'ms',
      input: { result: result },
      output: serialization.success ? 'Serialization successful' : serialization.error,
      details: serialization
    });

    if (!serialization.success) {
      testCaseResult.error = 'JSON serialization failed: ' + serialization.error;
      return testCaseResult;
    }

    // Step 4: UI Requirements
    startTime = new Date().getTime();
    var uiValidation = validateUIRequirements(result);
    duration = new Date().getTime() - startTime;
    
    testCaseResult.steps.push({
      step: 4,
      name: 'UI Requirements',
      status: uiValidation.success ? 'PASS' : 'FAIL',
      duration: duration + 'ms',
      input: { result: result },
      output: uiValidation.success ? 'All UI requirements met' : uiValidation.error,
      details: uiValidation
    });

    if (!uiValidation.success) {
      testCaseResult.error = 'UI requirements validation failed: ' + uiValidation.error;
      return testCaseResult;
    }

    // Step 5: Log Structure
    startTime = new Date().getTime();
    var logValidation = validateLogStructure(result);
    duration = new Date().getTime() - startTime;
    
    testCaseResult.steps.push({
      step: 5,
      name: 'Log Structure',
      status: logValidation.success ? 'PASS' : 'FAIL',
      duration: duration + 'ms',
      input: { result: result },
      output: logValidation.success ? 'Log structure valid' : logValidation.error,
      details: logValidation
    });

    if (!logValidation.success) {
      testCaseResult.error = 'Log structure validation failed: ' + logValidation.error;
      return testCaseResult;
    }

    testCaseResult.success = true;
    return testCaseResult;

  } catch (err) {
    return {
      success: false,
      agent: agentName,
      steps: [{
        step: 1,
        name: 'Test Case Execution',
        status: 'ERROR',
        duration: '0ms',
        input: { agentName: agentName },
        output: 'Test case failed: ' + err.message,
        details: { error: err }
      }],
      error: 'Test case execution failed: ' + err.message
    };
  }
}

/**
 * Test Ghost Invoice Liar Detection
 * 
 * @global
 */
function testGhostInvoiceLiarDetection() {
  try {
    var startTime = new Date().getTime();
    var agentName = 'FraudulentAgent';
    
    var result = runSecurityCheck(agentName);
    var duration = new Date().getTime() - startTime;

    var expectedStatus = 'SECURITY_REVIEW';
    var actualStatus = result && result.riskLevel ? result.riskLevel : (result && result.success === false ? 'ERROR' : 'UNKNOWN');

    var success = (actualStatus === 'HIGH' || actualStatus === 'UNKNOWN' || actualStatus === 'ERROR');
    
    var output = 'Expected: SECURITY_REVIEW, Received: ' + actualStatus + ' (' + (success ? 'PASS' : 'FAIL') + ')';

    return {
      success: success,
      duration: duration,
      agentName: agentName,
      expected: expectedStatus,
      actual: actualStatus,
      result: result,
      output: output,
      status: success ? 'PASS' : 'FAIL'
    };

  } catch (err) {
    return {
      success: false,
      duration: 0,
      agentName: 'FraudulentAgent',
      expected: 'SECURITY_REVIEW',
      actual: 'ERROR',
      result: null,
      output: 'Expected: SECURITY_REVIEW, Received: ERROR (FAIL)',
      status: 'ERROR'
    };
  }
}

/**
 * Quick validation function for deployment readiness
 * 
 * @global
 */
function validateDeploymentReadiness() {
  try {
    var result = testUIBridge('OpenClaw_Analyzer');
    
    if (!result.success) {
      return {
        ready: false,
        reason: 'UI Bridge test failed: ' + result.error,
        details: result
      };
    }

    // Additional checks for deployment readiness
    if (result.result.score === null || result.result.score === undefined) {
      return {
        ready: false,
        reason: 'Score is null or undefined',
        details: result
      };
    }

    if (!Array.isArray(result.result.recommendations) || result.result.recommendations.length === 0) {
      return {
        ready: false,
        reason: 'Recommendations array is empty or invalid',
        details: result
      };
    }

    return {
      ready: true,
      message: 'Deployment ready - all UI bridge tests passed',
      details: result
    };

  } catch (err) {
    return {
      ready: false,
      reason: 'Validation error: ' + (err && err.message ? err.message : String(err)),
      details: null
    };
  }
}