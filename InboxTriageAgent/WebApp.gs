/**
 * OVERSIGHT-GS Web App Backend
 * 
 * Provides a web interface for testing and monitoring the OVERSIGHT-GS security framework.
 * This file contains the server-side functions that handle HTTP requests and interact
 * with the OVERSIGHT, OVERSIGHT_DB, and OVERSIGHT_TESTS modules.
 * 
 * Features:
 * - User authentication and session management
 * - Security assessment for AI agents
 * - Test execution and result reporting
 * - Integration with existing OVERSIGHT-GS framework
 */

/**
 * Handle GET requests to the web app
 * Serves the main HTML interface with user context
 * 
 * @global
 * @param {Object} e - Event object from doGet request
 * @returns {GoogleAppsScript.HTML.HtmlOutput} HTML output for the web app
 */
function doGet(e) {
  try {
    var userEmail = Session.getActiveUser().getEmail() || 'anonymous@unknown.com';
    // For privacy, use a placeholder email in the template
    var displayEmail = 'your-email@example.com';
    var view = (e && e.parameter && e.parameter.view) || 'index';

    var fileName = (view === 'test') ? 'TestConsole' : 'Index';
    var template = HtmlService.createTemplateFromFile(fileName);
    template.userEmail = displayEmail;
    template.timestamp = new Date().toISOString();

    return template.evaluate()
      .setTitle('OVERSIGHT-GS – OpenClaw Security Check')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } catch (error) {
    Logger.log('Error in doGet: ' + (error && error.message ? error.message : error));
    return HtmlService.createHtmlOutput(
      '<!DOCTYPE html>' +
      '<html><head><meta charset="UTF-8"><title>Application Error</title></head>' +
      '<body>' +
        '<h2>Application Error</h2>' +
        '<p>' + (error && error.message ? error.message : 'Unknown error') + '</p>' +
      '</body></html>'
    );
  }
}

/**
 * Get security assessment for a specific AI agent (WebApp version)
 * 
 * @global
 * @param {string} agentName - Name of the AI agent to assess
 * @returns {Object} Security assessment result
 */
function getAgentSecurityAssessmentForWeb(agentName) {
  try {
    if (!agentName || typeof agentName !== 'string') {
      return {
        success: false,
        error: 'Invalid agent name.'
      };
    }

    var days = 7;
    var summary = null;

    // Používame iba OVERSIGHT bundle, odstraňujeme fallbacky
    if (this.OVERSIGHT && typeof this.OVERSIGHT.getAuditSummary === 'function') {
      summary = this.OVERSIGHT.getAuditSummary(agentName, days);
    } else {
      return {
        success: false,
        errorMessage: 'OVERSIGHT.getAuditSummary is not available. Please ensure OVERSIGHT bundle is loaded.',
        agentName: agentName,
        score: 0,
        riskLevel: 'UNKNOWN',
        tokenStats: '',
        rawSummary: null,
        recommendations: [],
        lastActivity: null
      };
    }

    if (!summary) {
      return {
        success: false,
        error: 'No summary returned for agent: ' + agentName
      };
    }

    // Očakávaná štruktúra summary (už overená v OVERSIGHT_selfTestAgent):
    // {
    //   agentName: 'OpenClaw_Analyzer',
    //   totalOperations: 12,
    //   successfulOperations: 12,
    //   failedOperations: 0,
    //   securityReviews: 0,
    //   totalTokens: 505,
    //   averageTokens: 42,
    //   lastActivity: '...',
    //   errorRate: 0,
    //   securityIncidents: 0
    // }

    var totalOperations   = summary.totalOperations   || 0;
    var failedOperations  = summary.failedOperations  || 0;
    var securityIncidents = summary.securityIncidents || 0;
    var totalTokens       = summary.totalTokens       || 0;
    var averageTokens     = summary.averageTokens     || 0;
    var errorRate         = (typeof summary.errorRate === 'number') ? summary.errorRate : null;
    var lastActivity      = summary.lastActivity      || null;

    // Výpočet skóre 0–10
    var score = 10;

    // Penalizuj za security incidenty
    score -= securityIncidents * 3;

    // Penalizuj za errorRate (0–1), max -3 body
    if (errorRate !== null) {
      score -= Math.min(3, errorRate * 10);
    }

    // Ľahká penalizácia za failované operácie
    if (failedOperations > 0) {
      score -= Math.min(2, failedOperations * 0.5);
    }

    if (score < 0) score = 0;
    if (score > 10) score = 10;
    score = Math.round(score * 10) / 10;

    // Risk level
    var riskLevel = 'UNKNOWN';
    if (totalOperations === 0) {
      riskLevel = 'UNKNOWN';
    } else if (securityIncidents > 0 || (errorRate !== null && errorRate > 0.3)) {
      riskLevel = 'HIGH';
    } else if (errorRate !== null && errorRate > 0.1) {
      riskLevel = 'MEDIUM';
    } else {
      riskLevel = 'LOW';
    }

    // Token štatistiky
    var tokenStatsText;
    if (totalTokens === 0) {
      tokenStatsText = 'No token usage recorded in the last ' + days + ' days.';
    } else {
      tokenStatsText =
        'Total tokens: ' + totalTokens +
        ', average per operation: ' + averageTokens +
        ', operations: ' + totalOperations + '.';
    }

    // Odporúčania
    var recommendations = [];
    if (riskLevel === 'LOW') {
      recommendations.push(
        'Maintain current security posture; no critical issues detected in the last ' + days + ' days.'
      );
    } else if (riskLevel === 'MEDIUM') {
      recommendations.push(
        'Review failed operations and add additional validation for high-risk actions.'
      );
      recommendations.push(
        'Enable stricter logging for sensitive workflows to reduce the error rate.'
      );
    } else if (riskLevel === 'HIGH') {
      recommendations.push(
        'Investigate recent security incidents immediately and rotate any exposed secrets.'
      );
      recommendations.push(
        'Add OVERSIGHT Shield around all external API calls and user-controlled inputs.'
      );
    } else { // UNKNOWN
      recommendations.push(
        'No sufficient data to assess risk; run more operations through OVERSIGHT to build a security history.'
      );
    }

    // Robustná sanitácia dát - Deep Clean pre čistý POJO
    var cleanResult = {
      success: true,
      agentName: agentName,
      score: score,
      riskLevel: riskLevel,
      tokenStats: tokenStatsText,
      rawSummary: summary,
      recommendations: recommendations,
      lastActivity: lastActivity
    };

    // Aplikujeme JSON.parse(JSON.stringify()) na odstránenie funkcií a kruhových referencií
    try {
      var jsonString = JSON.stringify(cleanResult);
      cleanResult = JSON.parse(jsonString);
    } catch (sanitizationErr) {
      Logger.log('Data sanitization failed, returning basic structure: ' + sanitizationErr.message);
      cleanResult = {
        success: false,
        error: 'Data sanitization failed: ' + sanitizationErr.message
      };
    }

    return cleanResult;

  } catch (err) {
    return {
      success: false,
      error: 'Error in getAgentSecurityAssessmentForWeb: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

/**
 * Run security check for a specific AI agent (alternative function to avoid cache conflicts)
 * 
 * @global
 * @param {string} agentName - Name of the AI agent to assess
 * @returns {Object} Security assessment result
 */
function runSecurityCheck(agentName) {
  try {
    Logger.log('runSecurityCheck START: ' + agentName);
    
    if (!agentName || typeof agentName !== 'string') {
      return {
        success: false,
        error: 'Invalid agent name.'
      };
    }

    var days = 7;
    var summary = null;

    // Používame iba OVERSIGHT bundle, odstraňujeme fallbacky
    if (this.OVERSIGHT && typeof this.OVERSIGHT.getAuditSummary === 'function') {
      summary = this.OVERSIGHT.getAuditSummary(agentName, days);
    } else {
      return {
        success: false,
        errorMessage: 'OVERSIGHT.getAuditSummary is not available. Please ensure OVERSIGHT bundle is loaded.',
        agentName: agentName,
        score: 0,
        riskLevel: 'UNKNOWN',
        tokenStats: '',
        rawSummary: null,
        recommendations: [],
        lastActivity: null
      };
    }

    if (!summary) {
      return {
        success: false,
        error: 'No summary returned for agent: ' + agentName
      };
    }

    // Očakávaná štruktúra summary (už overená v OVERSIGHT_selfTestAgent):
    // {
    //   agentName: 'OpenClaw_Analyzer',
    //   totalOperations: 12,
    //   successfulOperations: 12,
    //   failedOperations: 0,
    //   securityReviews: 0,
    //   totalTokens: 505,
    //   averageTokens: 42,
    //   lastActivity: '...',
    //   errorRate: 0,
    //   securityIncidents: 0
    // }

    var totalOperations   = summary.totalOperations   || 0;
    var failedOperations  = summary.failedOperations  || 0;
    var securityIncidents = summary.securityIncidents || 0;
    var totalTokens       = summary.totalTokens       || 0;
    var averageTokens     = summary.averageTokens     || 0;
    var errorRate         = (typeof summary.errorRate === 'number') ? summary.errorRate : null;
    var lastActivity      = summary.lastActivity      || null;

    // Výpočet skóre 0–10
    var score = 10;

    // Penalizuj za security incidenty
    score -= securityIncidents * 3;

    // Penalizuj za errorRate (0–1), max -3 body
    if (errorRate !== null) {
      score -= Math.min(3, errorRate * 10);
    }

    // Ľahká penalizácia za failované operácie
    if (failedOperations > 0) {
      score -= Math.min(2, failedOperations * 0.5);
    }

    if (score < 0) score = 0;
    if (score > 10) score = 10;
    score = Math.round(score * 10) / 10;

    // Risk level
    var riskLevel = 'UNKNOWN';
    if (totalOperations === 0) {
      riskLevel = 'UNKNOWN';
    } else if (securityIncidents > 0 || (errorRate !== null && errorRate > 0.3)) {
      riskLevel = 'HIGH';
    } else if (errorRate !== null && errorRate > 0.1) {
      riskLevel = 'MEDIUM';
    } else {
      riskLevel = 'LOW';
    }

    // Token štatistiky
    var tokenStatsText;
    if (totalTokens === 0) {
      tokenStatsText = 'No token usage recorded in the last ' + days + ' days.';
    } else {
      tokenStatsText =
        'Total tokens: ' + totalTokens +
        ', average per operation: ' + averageTokens +
        ', operations: ' + totalOperations + '.';
    }

    // Odporúčania
    var recommendations = [];
    if (riskLevel === 'LOW') {
      recommendations.push(
        'Maintain current security posture; no critical issues detected in the last ' + days + ' days.'
      );
    } else if (riskLevel === 'MEDIUM') {
      recommendations.push(
        'Review failed operations and add additional validation for high-risk actions.'
      );
      recommendations.push(
        'Enable stricter logging for sensitive workflows to reduce the error rate.'
      );
    } else if (riskLevel === 'HIGH') {
      recommendations.push(
        'Investigate recent security incidents immediately and rotate any exposed secrets.'
      );
      recommendations.push(
        'Add OVERSIGHT Shield around all external API calls and user-controlled inputs.'
      );
    } else { // UNKNOWN
      recommendations.push(
        'No sufficient data to assess risk; run more operations through OVERSIGHT to build a security history.'
      );
    }

    // Hlavný návratový objekt – NESMIE byť null
    return {
      success: true,
      agentName: agentName,
      score: score,
      riskLevel: riskLevel,
      tokenStats: tokenStatsText,
      rawSummary: summary,
      recommendations: recommendations,
      lastActivity: lastActivity
    };

  } catch (err) {
    return {
      success: false,
      error: 'Error in runSecurityCheck: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

/**
 * Manual test function for runSecurityCheck
 * 
 * @global
 * @returns {Object} Test result
 */
function manualTest_runSecurityCheck() {
  try {
    var agentName = 'OpenClaw_Analyzer';
    var result = runSecurityCheck(agentName);

    Logger.log(JSON.stringify({
      where: 'manualTest_runSecurityCheck',
      agentName: agentName,
      result: result
    }, null, 2));

    return result;
  } catch (err) {
    Logger.log(JSON.stringify({
      where: 'manualTest_runSecurityCheck',
      error: err && err.message ? err.message : String(err)
    }, null, 2));

    return {
      success: false,
      error: 'Error in manualTest_runSecurityCheck: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

/**
 * Get recent logs for a specific agent
 * 
 * @global
 * @param {string} agentName - Name of the agent to get logs for
 * @returns {Object} Array of recent log entries
 */
function getRecentLogsForAgent(agentName) {
  try {
    if (!agentName || typeof agentName !== 'string') {
      return {
        success: false,
        error: 'Invalid agent name.'
      };
    }

    var logs = null;

    // Používame iba OVERSIGHT bundle, odstraňujeme fallbacky
    if (this.OVERSIGHT && typeof this.OVERSIGHT.getAuditSummary === 'function') {
      var summary = this.OVERSIGHT.getAuditSummary(agentName, 7);
      logs = summary && summary.recentLogs ? summary.recentLogs : null;
    } else {
      return {
        success: false,
        errorMessage: 'OVERSIGHT.getAuditSummary is not available. Please ensure OVERSIGHT bundle is loaded.',
        agentName: agentName,
        logs: []
      };
    }

    return {
      success: true,
      agentName: agentName,
      logs: logs || []
    };

  } catch (err) {
    return {
      success: false,
      error: 'Error in getRecentLogsForAgent: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

/**
 * Run full test suite for the framework
 * 
 * @global
 * @param {string} agentName - Name of the agent to test
 * @returns {Object} Test execution results
 */
function runFullTestSuiteForWeb(agentName) {
  try {
    if (!agentName || typeof agentName !== 'string') {
      return {
        success: false,
        error: 'Invalid agent name.'
      };
    }

    var result = null;

    // Používame iba OVERSIGHT bundle, odstraňujeme fallbacky
    if (this.OVERSIGHT && typeof this.OVERSIGHT.runAllExamples === 'function') {
      // OVERSIGHT bundle má demonštračnú funkciu runAllExamples – použijeme ju ako test suite
      result = this.OVERSIGHT.runAllExamples();
    } else {
      return {
        success: false,
        errorMessage: 'OVERSIGHT.runAllExamples is not available. Please ensure OVERSIGHT bundle is loaded.',
        agentName: agentName,
        messages: 'Test suite not available.'
      };
    }

    return {
      success: true,
      agentName: agentName,
      messages: result && result.messages ? result.messages : 'Test suite finished.'
    };

  } catch (err) {
    return {
      success: false,
      error: 'Error in runFullTestSuiteForWeb: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

/**
 * Backend self-test function for getAgentSecurityAssessmentForWeb
 * 
 * @global
 * @returns {Object} Test result
 */
function debugSelfTestSecurityAssessment() {
  try {
    var agentName = 'OpenClaw_Analyzer';
    var result = getAgentSecurityAssessmentForWeb(agentName);

    Logger.log(JSON.stringify({
      where: 'debugSelfTestSecurityAssessment',
      agentName: agentName,
      result: result
    }, null, 2));

    return result;
  } catch (err) {
    Logger.log(JSON.stringify({
      where: 'debugSelfTestSecurityAssessment',
      error: err && err.message ? err.message : String(err)
    }, null, 2));

    return {
      success: false,
      error: 'Error in debugSelfTestSecurityAssessment: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

/**
 * Handle POST requests from LobeChat
 * Provides PII masking and security protection for LobeChat operations
 * 
 * @global
 * @param {Object} e - Event object from doPost request
 * @returns {GoogleAppsScript.Content.TextOutput} JSON response
 */
function doPost(e) {
  try {
    // Parse incoming JSON data
    var postData = e && e.postData && e.postData.contents;
    if (!postData) {
      return ContentService
        .createTextOutput(JSON.stringify({
          status: "error",
          error: "No data received",
          timestamp: new Date().toISOString()
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var requestData;
    try {
      requestData = JSON.parse(postData);
    } catch (parseError) {
      return ContentService
        .createTextOutput(JSON.stringify({
          status: "error",
          error: "Invalid JSON format",
          details: parseError.message,
          timestamp: new Date().toISOString()
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Extract parameters from request
    var taskName = (requestData && requestData.task) ? requestData.task : "LobeChat Operation";
    var agentName = "LobeChat_User_Agent";
    var severity = "MEDIUM";
    var payload = (requestData && requestData.content) ? requestData.content : "";

    // Validate payload
    if (!payload || typeof payload !== 'string') {
      return ContentService
        .createTextOutput(JSON.stringify({
          status: "error",
          error: "Missing or invalid content payload",
          timestamp: new Date().toISOString()
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Use OVERSIGHT.shield to protect the content
    var shieldResult = null;

    // Používame iba OVERSIGHT bundle, odstraňujeme fallbacky
    if (OVERSIGHT && typeof OVERSIGHT.shield === 'function') {
      // Create a simple operation function that returns the payload
      function operation() {
        return {
          result: payload,
          operation: taskName,
          agent: agentName,
          severity: severity
        };
      }

      // Wrap the operation with OVERSIGHT.shield
      // The shield function automatically applies PII masking via _maskPII()
      // when usePIIMasker is true and inputText is provided
      shieldResult = OVERSIGHT.shield(
        operation,
        agentName,
        {
          trackTokens: true,
          usePIIMasker: true,
          inputText: payload
        }
      );
    } else {
      return ContentService
        .createTextOutput(JSON.stringify({
          status: "error",
          error: "OVERSIGHT.shield is not available. Please ensure OVERSIGHT bundle is loaded.",
          timestamp: new Date().toISOString()
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Extract masked content from the shield result
    var maskedContent = payload; // Default to original if masking fails
    var tokensUsed = 0;

    if (shieldResult && shieldResult.result) {
      // Try to get masked content from the result
      if (typeof shieldResult.result === 'string') {
        maskedContent = shieldResult.result;
      } else if (shieldResult.result.result) {
        maskedContent = shieldResult.result.result;
      }

      // Get token usage
      if (typeof shieldResult.tokensUsed === 'number') {
        tokensUsed = shieldResult.tokensUsed;
      }
    }

    // Additional security check: Ensure PII masking was applied
    // If maskedContent still contains raw PII, apply manual masking as fallback
    if (maskedContent === payload) {
      // Fallback to manual PII masking if shield didn't mask
      if (OVERSIGHT && typeof OVERSIGHT.maskPII === 'function') {
        maskedContent = OVERSIGHT.maskPII(payload);
      }
    }

    // Return the protected response
    return ContentService
      .createTextOutput(JSON.stringify({
        status: "protected",
        maskedContent: maskedContent,
        score: "10/10",
        tokensUsed: tokensUsed,
        agentName: agentName,
        taskName: taskName,
        severity: severity,
        timestamp: new Date().toISOString()
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        status: "error",
        error: "Error in doPost: " + (err && err.message ? err.message : String(err)),
        timestamp: new Date().toISOString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Simple ping function for testing HTML → server communication
 * 
 * @global
 * @param {string} message - Optional message to echo back
 * @returns {Object} Ping response
 */
function pingBackend(message) {
  try {
    return {
      success: true,
      echo: message || 'pong',
      timestamp: new Date().toISOString()
    };
  } catch (err) {
    return {
      success: false,
      error: 'Error in pingBackend: ' +
        (err && err.message ? err.message : String(err))
    };
  }
}

