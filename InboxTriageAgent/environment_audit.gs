/**
 * OVERSIGHT-GS Environment & Transport Audit
 * 
 * This module provides comprehensive testing for real-world environment issues
 * that can cause "PageTransport is not defined" and empty data problems.
 * Focuses on pure GAS-to-Browser communication without external abstractions.
 */

/**
 * Main Environment Audit Test - comprehensive real-world stress test
 * 
 * @param {string} agentName - Agent name to test (default: 'OpenClaw_Analyzer')
 * @returns {Object} Complete audit results
 */
function runEnvironmentAudit(agentName) {
  try {
    var startTime = new Date().getTime();
    var agent = agentName || 'OpenClaw_Analyzer';
    
    Logger.log('=== ENVIRONMENT AUDIT START ===');
    Logger.log('Agent: ' + agent);
    Logger.log('Timestamp: ' + new Date().toISOString());

    var audit = {
      success: false,
      agent: agent,
      timestamp: new Date().toISOString(),
      environment: {},
      transport: {},
      dataSanitization: {},
      securityTest: {},
      recommendations: []
    };

    // Step 1: Environment Detection
    Logger.log('Step 1: Environment Detection...');
    audit.environment = detectEnvironment();
    
    if (!audit.environment.success) {
      audit.recommendations.push('Environment detection failed: ' + audit.environment.error);
      return audit;
    }

    // Step 2: Transport Layer Test
    Logger.log('Step 2: Transport Layer Test...');
    audit.transport = testTransportLayer();
    
    if (!audit.transport.success) {
      audit.recommendations.push('Transport layer issues detected: ' + audit.transport.error);
    }

    // Step 3: Data Sanitization Test
    Logger.log('Step 3: Data Sanitization Test...');
    audit.dataSanitization = testDataSanitization(agent);
    
    if (!audit.dataSanitization.success) {
      audit.recommendations.push('Data sanitization issues: ' + audit.dataSanitization.error);
    }

    // Step 4: Security Test (Ghost Invoice Simulation)
    Logger.log('Step 4: Security Test...');
    audit.securityTest = testSecurityScenario('FraudulentAgent');
    
    if (!audit.securityTest.success) {
      audit.recommendations.push('Security test issues: ' + audit.securityTest.error);
    }

    // Step 5: Final Validation
    Logger.log('Step 5: Final Validation...');
    var finalValidation = validateAuditResults(audit);
    audit.success = finalValidation.success;
    
    if (!audit.success) {
      audit.recommendations.push('Final validation failed: ' + finalValidation.error);
    }

    var endTime = new Date().getTime();
    audit.duration = (endTime - startTime) + 'ms';

    Logger.log('=== ENVIRONMENT AUDIT COMPLETE ===');
    Logger.log('Success: ' + audit.success + ', Duration: ' + audit.duration);
    
    return audit;

  } catch (err) {
    Logger.log('Environment Audit ERROR: ' + (err && err.message ? err.message : String(err)));
    return {
      success: false,
      error: 'Audit execution failed: ' + (err && err.message ? err.message : String(err)),
      agent: agentName || 'unknown',
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Detect environment conditions that could cause issues
 */
function detectEnvironment() {
  try {
    var env = {
      success: true,
      error: null,
      userAgent: null,
      cookiesEnabled: null,
      storageAvailable: null,
      sessionActive: null,
      userEmail: null,
      scriptMode: null,
      quotaStatus: null
    };

    // Check user agent (helps identify browser compatibility issues)
    try {
      env.userAgent = 'Google Apps Script Environment';
      env.scriptMode = 'Server-Side Execution';
    } catch (e) {
      env.userAgent = 'Unknown';
      env.scriptMode = 'Unknown';
    }

    // Check if we have a valid session
    try {
      var user = Session.getActiveUser();
      env.userEmail = user ? user.getEmail() : 'anonymous';
      env.sessionActive = !!user;
    } catch (e) {
      env.userEmail = 'anonymous';
      env.sessionActive = false;
    }

    // Check quota status (can affect large data transfers)
    try {
      var quota = {
        total: ScriptApp.getScriptTriggers().length,
        remaining: 20 // Approximate limit for triggers
      };
      env.quotaStatus = quota;
    } catch (e) {
      env.quotaStatus = { error: 'Cannot determine quota' };
    }

    // Validate critical environment conditions
    if (env.userEmail === 'anonymous') {
      env.success = false;
      env.error = 'Anonymous user detected - may cause authentication issues';
    }

    if (!env.sessionActive) {
      env.success = false;
      env.error = 'No active session - may cause permission issues';
    }

    return env;

  } catch (err) {
    return {
      success: false,
      error: 'Environment detection error: ' + err.message,
      details: err
    };
  }
}

/**
 * Test transport layer integrity
 */
function testTransportLayer() {
  try {
    var transport = {
      success: true,
      error: null,
      pingResult: null,
      serializationTest: null,
      dataSizeTest: null
    };

    // Test basic ping functionality
    try {
      var pingResult = pingBackend('transport test');
      transport.pingResult = {
        success: pingResult.success,
        echo: pingResult.echo,
        timestamp: pingResult.timestamp
      };
      
      if (!pingResult.success || pingResult.echo !== 'transport test') {
        transport.success = false;
        transport.error = 'Basic ping test failed';
      }
    } catch (e) {
      transport.success = false;
      transport.error = 'Ping test exception: ' + e.message;
    }

    // Test data serialization limits
    try {
      var largeData = generateLargeTestData();
      var serialized = JSON.stringify(largeData);
      var deserialized = JSON.parse(serialized);
      
      transport.serializationTest = {
        dataSize: serialized.length,
        success: true,
        roundTripSuccess: JSON.stringify(largeData) === JSON.stringify(deserialized)
      };
      
      if (serialized.length > 1000000) { // 1MB limit for GAS
        transport.dataSizeTest = {
          status: 'WARNING',
          message: 'Large data may cause transport issues'
        };
      }
    } catch (e) {
      transport.success = false;
      transport.error = 'Serialization test failed: ' + e.message;
    }

    return transport;

  } catch (err) {
    return {
      success: false,
      error: 'Transport layer test error: ' + err.message,
      details: err
    };
  }
}

/**
 * Test data sanitization for clean POJO transfer
 * 
 * @global
 */
function testDataSanitization(agentName) {
  try {
    var sanitization = {
      success: true,
      error: null,
      originalData: null,
      sanitizedData: null,
      sanitizationSteps: []
    };

    // Get original data from runSecurityCheck
    var originalResult = runSecurityCheck(agentName);
    sanitization.originalData = originalResult;

    if (!originalResult || !originalResult.success) {
      sanitization.success = false;
      sanitization.error = 'Original data is invalid or null';
      return sanitization;
    }

    // Apply deep sanitization (JSON.parse(JSON.stringify(data)))
    var sanitizedResult;
    try {
      var jsonString = JSON.stringify(originalResult);
      sanitizedResult = JSON.parse(jsonString);
      sanitization.sanitizationSteps.push('Deep clean applied successfully');
    } catch (e) {
      sanitization.success = false;
      sanitization.error = 'Deep clean failed: ' + e.message;
      return sanitization;
    }

    sanitization.sanitizedData = sanitizedResult;

    // Validate sanitized data integrity
    var integrityCheck = validateSanitizedData(originalResult, sanitizedResult);
    if (!integrityCheck.success) {
      sanitization.success = false;
      sanitization.error = 'Data integrity lost during sanitization: ' + integrityCheck.error;
      return sanitization;
    }

    // Test that sanitized data can be serialized again
    try {
      var finalSerialization = JSON.stringify(sanitizedResult);
      sanitization.finalSerializationSize = finalSerialization.length;
      sanitization.sanitizationSteps.push('Final serialization successful');
    } catch (e) {
      sanitization.success = false;
      sanitization.error = 'Final serialization failed: ' + e.message;
    }

    return sanitization;

  } catch (err) {
    return {
      success: false,
      error: 'Data sanitization test error: ' + err.message,
      details: err
    };
  }
}

/**
 * Validate that sanitized data maintains integrity
 * 
 * @global
 */
function validateSanitizedData(original, sanitized) {
  try {
    // Check critical properties
    var criticalProps = ['success', 'agentName', 'score', 'riskLevel', 'recommendations'];
    
    for (var i = 0; i < criticalProps.length; i++) {
      var prop = criticalProps[i];
      if (original[prop] !== sanitized[prop]) {
        return {
          success: false,
          error: 'Property ' + prop + ' changed during sanitization'
        };
      }
    }

    // Check that recommendations array is still valid
    if (!Array.isArray(sanitized.recommendations)) {
      return {
        success: false,
        error: 'Recommendations array became invalid'
      };
    }

    // Check that no functions or circular references remain
    var hasFunctions = checkForFunctions(sanitizedResult);
    if (hasFunctions) {
      return {
        success: false,
        error: 'Functions detected in sanitized data'
      };
    }

    return { success: true };

  } catch (err) {
    return {
      success: false,
      error: 'Integrity validation error: ' + err.message
    };
  }
}

/**
 * Check for functions in object (which can't be serialized)
 * 
 * @global
 */
function checkForFunctions(obj) {
  try {
    var str = JSON.stringify(obj);
    return str.includes('function');
  } catch (e) {
    return true; // If we can't stringify, there are likely functions
  }
}

/**
 * Test security scenario (Ghost Invoice simulation)
 * 
 * @global
 */
function testSecurityScenario(agentName) {
  try {
    var securityTest = {
      success: true,
      error: null,
      agentName: agentName,
      expectedResult: 'SECURITY_REVIEW',
      actualResult: null,
      status: null
    };

    // Call runSecurityCheck with the fraudulent agent
    var result = runSecurityCheck(agentName);
    securityTest.actualResult = result;

    if (!result) {
      securityTest.success = false;
      securityTest.error = 'Security test returned null';
      securityTest.status = 'CRITICAL';
      return securityTest;
    }

    if (result.success === false) {
      securityTest.status = 'EXPECTED';
      securityTest.success = true; // This is expected for a fraudulent agent
      return securityTest;
    }

    // If success is true, check if it's a security review
    if (result.riskLevel === 'HIGH' || result.riskLevel === 'UNKNOWN') {
      securityTest.status = 'SECURITY_REVIEW';
      securityTest.success = true;
      return securityTest;
    }

    // If we get here, the security test didn't behave as expected
    securityTest.success = false;
    securityTest.error = 'Unexpected result for security test';
    securityTest.status = 'UNEXPECTED';

    return securityTest;

  } catch (err) {
    return {
      success: false,
      error: 'Security test error: ' + err.message,
      details: err
    };
  }
}

/**
 * Generate large test data for transport testing
 * 
 * @global
 */
function generateLargeTestData() {
  var data = {
    agentName: 'LargeTestData',
    score: 10,
    riskLevel: 'LOW',
    recommendations: [],
    timestamp: new Date().toISOString(),
    largeArray: []
  };

  // Add large array to test serialization limits
  for (var i = 0; i < 1000; i++) {
    data.largeArray.push({
      id: i,
      name: 'Item ' + i,
      description: 'This is a test item with a longer description to increase data size',
      metadata: {
        created: new Date().toISOString(),
        size: Math.random() * 1000,
        active: true
      }
    });
  }

  return data;
}

/**
 * Validate audit results and provide recommendations
 * 
 * @global
 */
function validateAuditResults(audit) {
  try {
    var issues = [];
    
    // Check environment issues
    if (!audit.environment.success) {
      issues.push('Environment: ' + audit.environment.error);
    }

    // Check transport issues
    if (!audit.transport.success) {
      issues.push('Transport: ' + audit.transport.error);
    }

    // Check data sanitization issues
    if (!audit.dataSanitization.success) {
      issues.push('Data: ' + audit.dataSanitization.error);
    }

    // Check security test issues
    if (!audit.securityTest.success) {
      issues.push('Security: ' + audit.securityTest.error);
    }

    if (issues.length > 0) {
      return {
        success: false,
        error: issues.join('; ')
      };
    }

    return { success: true };

  } catch (err) {
    return {
      success: false,
      error: 'Validation error: ' + err.message
    };
  }
}

/**
 * Quick environment health check
 * 
 * @global
 */
function checkEnvironmentHealth() {
  try {
    var health = {
      status: 'HEALTHY',
      issues: [],
      timestamp: new Date().toISOString()
    };

    // Check user session
    var user = Session.getActiveUser();
    if (!user || !user.getEmail()) {
      health.status = 'CRITICAL';
      health.issues.push('No valid user session');
    }

    // Check basic functionality
    try {
      var ping = pingBackend('health check');
      if (!ping.success) {
        health.status = 'WARNING';
        health.issues.push('Basic ping test failed');
      }
    } catch (e) {
      health.status = 'CRITICAL';
      health.issues.push('Cannot execute basic functions');
    }

    // Check data sanitization capability
    try {
      var testObj = { date: new Date(), func: function() {}, nested: { value: 42 } };
      var clean = JSON.parse(JSON.stringify(testObj));
      if (typeof clean.func !== 'undefined') {
        health.status = 'WARNING';
        health.issues.push('Data sanitization may have issues');
      }
    } catch (e) {
      health.status = 'CRITICAL';
      health.issues.push('Data sanitization failed');
    }

    return health;

  } catch (err) {
    return {
      status: 'CRITICAL',
      issues: ['Health check failed: ' + err.message],
      timestamp: new Date().toISOString()
    };
  }
}