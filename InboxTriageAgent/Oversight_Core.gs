/**
 * OVERSIGHT-GS - Security & Audit Framework for AI Agents in Google Apps Script
 * 
 * This file contains the main OVERSIGHT object that serves as the 'Black Box' 
 * for AI agents, providing comprehensive security auditing and monitoring capabilities.
 * 
 * Focus: Security & Audit for OpenClaw Community
 * Priority: PII Masking (Security) and Action Verification (Truthfulness)
 * 
 * @author OVERSIGHT-GS Framework
 * @version 1.0.0
 */

/**
 * Main OVERSIGHT object - the 'Black Box' for AI agents
 * Provides centralized security auditing and monitoring for AI agent operations
 */
var OVERSIGHT = (function() {
  'use strict';
  
  // Configuration constants
  var CONFIG = {
    MAX_TOKENS_PER_LOG: 10000,
    LOG_RETENTION_DAYS: 90,
    BATCH_SIZE: 50
  };
  
  /**
   * Core logging function - the 'Black Box' recorder for AI agent operations
   * 
   * @param {string} agentName - Name/identifier of the AI agent being audited
   * @param {string} status - Status of the operation (SUCCESS, ERROR, WARNING, etc.)
   * @param {number} tokens - Number of tokens processed
   * @param {string|Object} details - Detailed information about the operation (PII will be masked)
   * @returns {Object} Result object with success status and log entry ID
   */
  function logTask(agentName, status, tokens, details) {
    try {
      // Input validation
      if (!agentName || typeof agentName !== 'string') {
        throw new Error('Invalid agent name provided');
      }
      
      if (!status || typeof status !== 'string') {
        throw new Error('Invalid status provided');
      }
      
      if (typeof tokens !== 'number' || tokens < 0) {
        throw new Error('Invalid token count provided');
      }
      
      // Prepare log entry with security-first approach
      var logEntry = {
        timestamp: new Date(),
        agentName: agentName.trim(),
        status: status.toUpperCase(),
        tokens: Math.round(tokens),
        details: _maskPII(typeof details === 'object' ? JSON.stringify(details) : String(details)),
        sessionId: _generateSessionId(),
        environment: _getEnvironmentInfo(),
        securityFlags: _analyzeSecurity(details)
      };
      
      // Validate and sanitize details with security focus
      if (logEntry.details.length > CONFIG.MAX_TOKENS_PER_LOG) {
        logEntry.details = logEntry.details.substring(0, CONFIG.MAX_TOKENS_PER_LOG) + '... [TRUNCATED]';
      }
      
      // Verify action truthfulness and security compliance
      var verification = _verifyActionTruthfulness(logEntry);
      if (!verification.approved) {
        logEntry.status = 'SECURITY_REVIEW';
        logEntry.details += ' | SECURITY ALERT: ' + verification.reason;
      }
      
      // Write to database
      var result = _writeToDatabase(logEntry);
      
      return {
        success: true,
        logId: result.logId,
        message: 'Task logged successfully'
      };
      
    } catch (error) {
      // Fallback logging in case of database issues
      Logger.log('Oversight Error: ' + error.message);
      return {
        success: false,
        error: error.message,
        message: 'Failed to log task - ' + error.message
      };
    }
  }
  
  /**
   * Generate unique session ID for tracking related operations
   * @private
   * @returns {string} Unique session identifier
   */
  function _generateSessionId() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  /**
   * Collect environment information for audit trail
   * @private
   * @returns {Object} Environment metadata
   */
  function _getEnvironmentInfo() {
    return {
      scriptId: ScriptApp.getScriptId(),
      executionTime: Date.now(),
      timeZone: Session.getScriptTimeZone(),
      user: Session.getActiveUser().getEmail() || 'unknown'
    };
  }
  
  /**
   * Write log entry to the database
   * @private
   * @param {Object} logEntry - The log entry to write
   * @returns {Object} Write result with log ID
   */
  function _writeToDatabase(logEntry) {
    try {
      var sheet = _getLedgerSheet();
      var row = [
        logEntry.timestamp,
        logEntry.agentName,
        logEntry.status,
        logEntry.tokens,
        logEntry.details,
        logEntry.sessionId,
        logEntry.environment.scriptId,
        logEntry.environment.user,
        JSON.stringify(logEntry.securityFlags)
      ];
      
      sheet.appendRow(row);
      
      // Return the row number as log ID
      return {
        logId: sheet.getLastRow(),
        success: true
      };
      
    } catch (error) {
      throw new Error('Database write failed: ' + error.message);
    }
  }
  
  /**
   * Get or create the ledger sheet for logging
   * @private
   * @returns {GoogleAppsScript.Spreadsheet.Sheet} The ledger sheet
   */
  function _getLedgerSheet() {
    var sheet = OVERSIGHT_DB.getLedgerSheet();
    if (!sheet) {
      throw new Error('Failed to access OVERSIGHT_LOGS sheet');
    }
    return sheet;
  }
  
  /**
   * Get security audit summary for a specific agent
   * @param {string} agentName - Name of the agent to get summary for
   * @param {number} days - Number of days to look back (default: 7)
   * @returns {Object} Security audit summary statistics
   */
  function getAuditSummary(agentName, days) {
    try {
      var sheet = _getLedgerSheet();
      var data = sheet.getDataRange().getValues();
      var lookbackDays = days || 7;
      var cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - lookbackDays);
      
      var summary = {
        agentName: agentName,
        totalOperations: 0,
        successfulOperations: 0,
        failedOperations: 0,
        securityReviews: 0,
        totalTokens: 0,
        averageTokens: 0,
        lastActivity: null,
        errorRate: 0,
        securityIncidents: 0
      };
      
      for (var i = 1; i < data.length; i++) {
        var row = data[i];
        var timestamp = new Date(row[0]);
        var rowAgentName = row[1];
        
        if (rowAgentName === agentName && timestamp >= cutoffDate) {
          summary.totalOperations++;
          
          if (row[2] === 'SUCCESS') {
            summary.successfulOperations++;
          } else if (row[2] === 'SECURITY_REVIEW') {
            summary.securityReviews++;
          } else {
            summary.failedOperations++;
          }
          
          summary.totalTokens += row[3];
          
          if (!summary.lastActivity || timestamp > summary.lastActivity) {
            summary.lastActivity = timestamp;
          }
        }
      }
      
      if (summary.totalOperations > 0) {
        summary.averageTokens = Math.round(summary.totalTokens / summary.totalOperations);
        summary.errorRate = Math.round((summary.failedOperations / summary.totalOperations) * 100);
      }
      
      return summary;
      
    } catch (error) {
      return {
        error: error.message,
        summary: null
      };
    }
  }
  
  /**
   * Clean old audit logs based on retention policy
   * @param {number} retentionDays - Number of days to keep logs (default: 90)
   * @returns {Object} Cleanup result
   */
  function cleanupOldLogs(retentionDays) {
    try {
      var sheet = _getLedgerSheet();
      var data = sheet.getDataRange().getValues();
      var retention = retentionDays || CONFIG.LOG_RETENTION_DAYS;
      var cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retention);
      
      var rowsToDelete = [];
      
      // Start from row 1 (skip header)
      for (var i = 1; i < data.length; i++) {
        var timestamp = new Date(data[i][0]);
        if (timestamp < cutoffDate) {
          rowsToDelete.push(i + 1); // +1 because getValues is 0-indexed but sheet rows are 1-indexed
        }
      }
      
      // Delete rows in reverse order to avoid shifting issues
      for (var j = rowsToDelete.length - 1; j >= 0; j--) {
        sheet.deleteRow(rowsToDelete[j]);
      }
      
      return {
        success: true,
        deletedRows: rowsToDelete.length,
        message: 'Cleaned up ' + rowsToDelete.length + ' old log entries'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Mask PII (Personally Identifiable Information) from log details
   * @private
   * @param {string} text - Text to sanitize
   * @returns {string} Sanitized text with PII masked
   */
  function _maskPII(text) {
    if (!text || typeof text !== 'string') {
      return text;
    }
    
    var sanitized = text;
    
    // Email addresses
    sanitized = sanitized.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_REDACTED]');
    
    // Phone numbers (various formats)
    sanitized = sanitized.replace(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, '[PHONE_REDACTED]');
    sanitized = sanitized.replace(/\(\d{3}\)\s?\d{3}[-.\s]?\d{4}/g, '[PHONE_REDACTED]');
    
    // Credit card numbers
    sanitized = sanitized.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, '[CARD_REDACTED]');
    
    // Social Security Numbers
    sanitized = sanitized.replace(/\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g, '[SSN_REDACTED]');
    
    // IP addresses
    sanitized = sanitized.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[IP_REDACTED]');
    
    // URLs with potential sensitive data
    sanitized = sanitized.replace(/https?:\/\/[^\s]+/g, function(url) {
      try {
        var urlObj = new URL(url);
        return urlObj.origin + '/[PATH_REDACTED]';
      } catch (e) {
        return '[URL_REDACTED]';
      }
    });
    
    return sanitized;
  }
  
  /**
   * Analyze security flags for the operation
   * @private
   * @param {string|Object} details - Operation details to analyze
   * @returns {Object} Security analysis flags
   */
  function _analyzeSecurity(details) {
    var text = typeof details === 'object' ? JSON.stringify(details) : String(details);
    var flags = {
      containsPII: false,
      containsSensitiveData: false,
      containsExternalCalls: false,
      riskLevel: 'LOW'
    };
    
    // Check for PII indicators
    var piiPatterns = [
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
      /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/,
      /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/,
      /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/
    ];
    
    piiPatterns.forEach(function(pattern) {
      if (pattern.test(text)) {
        flags.containsPII = true;
        flags.riskLevel = 'HIGH';
      }
    });
    
    // Check for sensitive keywords
    var sensitiveKeywords = ['password', 'secret', 'token', 'api_key', 'private_key', 'confidential'];
    sensitiveKeywords.forEach(function(keyword) {
      if (text.toLowerCase().includes(keyword)) {
        flags.containsSensitiveData = true;
        flags.riskLevel = flags.riskLevel === 'HIGH' ? 'CRITICAL' : 'MEDIUM';
      }
    });
    
    // Check for external API calls
    if (text.includes('fetch') || text.includes('http') || text.includes('api')) {
      flags.containsExternalCalls = true;
      flags.riskLevel = flags.riskLevel === 'CRITICAL' ? 'CRITICAL' : 'MEDIUM';
    }
    
    return flags;
  }
  
  /**
   * Verify action truthfulness and security compliance
   * @private
   * @param {Object} logEntry - The log entry to verify
   * @returns {Object} Verification result
   */
  function _verifyActionTruthfulness(logEntry) {
    var details = logEntry.details.toLowerCase();
    
    // Check for potentially misleading operations
    var truthfulnessChecks = [
      {
        pattern: /fake|mock|simulate|pretend/,
        reason: 'Operation may be simulating or faking data'
      },
      {
        pattern: /bypass|circumvent|avoid|skip/,
        reason: 'Operation may be attempting to bypass security measures'
      },
      {
        pattern: /delete.*log|clear.*history|erase.*trace/,
        reason: 'Operation may be attempting to hide activity'
      },
      {
        pattern: /admin|root|sudo|elevate/,
        reason: 'Operation may be attempting privilege escalation'
      }
    ];
    
    for (var i = 0; i < truthfulnessChecks.length; i++) {
      var check = truthfulnessChecks[i];
      if (check.pattern.test(details)) {
        return {
          approved: false,
          reason: check.reason
        };
      }
    }
    
    return {
      approved: true,
      reason: 'Operation appears legitimate'
    };
  }
  
  // Public API
  return {
    logTask: logTask,
    getAuditSummary: getAuditSummary,
    cleanupOldLogs: cleanupOldLogs,
    
    // Security functions
    maskPII: _maskPII,
    analyzeSecurity: _analyzeSecurity,
    verifyActionTruthfulness: _verifyActionTruthfulness,
    
    // Configuration access
    CONFIG: CONFIG
  };
  
})();