/**
 * OVERSIGHT_BUNDLE - Complete single-file distribution of OVERSIGHT-GS Security Framework
 * 
 * This file contains the entire OVERSIGHT-GS framework in a single, self-contained
 * file that can be easily distributed to the OpenClaw community. It includes:
 * 
 * 1. OVERSIGHT Core - Main security auditing and monitoring functionality
 * 2. OVERSIGHT DB - Database management for security logs
 * 3. OVERSIGHT Shield - Universal wrapper function for easy integration
 * 4. Self-install functionality for automatic setup
 * 5. Quick start examples and usage guide
 * 
 * Focus: Security & Audit for OpenClaw Community
 * Priority: PII Masking (Security) and Action Verification (Truthfulness)
 * 
 * @author OVERSIGHT-GS Framework
 * @version 1.0.0
 */

/**
 * OVERSIGHT-GS Complete Framework Bundle
 * 
 * This is a single-file distribution containing the complete OVERSIGHT-GS
 * security and audit framework for Google Apps Script. Simply copy this
 * file into your Google Apps Script project and you're ready to go!
 * 
 * Features:
 * - PII Masking for sensitive data protection
 * - Action Verification for detecting malicious operations
 * - Token Usage Monitoring for cost tracking
 * - Security Audit Logging with comprehensive analysis
 * - Self-install functionality for automatic setup
 */

// ============================================================================
// GUARDIAN HOOKS - Cross-System Verification Interface
// ============================================================================

/**
 * Global hook system for cross-system verification
 * Provides optional integration points for external verification systems
 * 
 * Usage:
 * - Define hooks in your project to enable cross-system verification
 * - Hooks are optional - framework works without them
 * - Each hook should return { verified: boolean, reason: string }
 */
var GUARDIAN_HOOKS = (typeof globalThis !== 'undefined' && globalThis.GUARDIAN_HOOKS) || {
  /**
   * Verify calendar-related actions
   * @param {Object} logEntry - The log entry to verify
   * @returns {Object} Verification result
   */
  verifyCalendarAction: function(logEntry) {
    return { verified: false, reason: 'No calendar verification hook implemented' };
  },
  
  /**
   * Verify billing-related actions
   * @param {Object} logEntry - The log entry to verify
   * @returns {Object} Verification result
   */
  verifyBillingAction: function(logEntry) {
    return { verified: false, reason: 'No billing verification hook implemented' };
  },
  
  /**
   * Verify Gmail-related actions
   * @param {Object} logEntry - The log entry to verify
   * @returns {Object} Verification result
   */
  verifyGmailAction: function(logEntry) {
    return { verified: false, reason: 'No gmail verification hook implemented' };
  }
};

// ============================================================================
// OVERSIGHT_DB - Database management for security logs
// ============================================================================

/**
 * Database management object for OVERSIGHT-GS
 * Handles creation, access, and management of the security audit ledger
 */
var OVERSIGHT_DB = (function() {
  'use strict';
  
  // Database configuration
  var CONFIG = {
    LEDGER_SHEET_NAME: 'OVERSIGHT_LOGS',
    LEDGER_TAB_NAME: 'Security_Audit_Logs',
    METADATA_TAB_NAME: 'System_Metadata',
    MAX_SHEET_ROWS: 2000000, // Google Sheets limit
    BATCH_SIZE: 100
  };
  
  /**
   * Get or create the main ledger sheet for security audit logging
   * This is the 'OVERSIGHT_LOGS' - the central database for all security audit records
   * 
   * @returns {GoogleAppsScript.Spreadsheet.Sheet|null} The ledger sheet or null if creation failed
   */
  function getLedgerSheet() {
    try {
      var spreadsheet = _getOrCreateLedgerSpreadsheet();
      if (!spreadsheet) {
        return null;
      }
      
      var sheet = spreadsheet.getSheetByName(CONFIG.LEDGER_TAB_NAME);
      
      if (!sheet) {
        sheet = _createLedgerTab(spreadsheet);
      } else {
        // Ensure headers exist with security focus
        _ensureHeaders(sheet);
      }
      
      return sheet;
      
    } catch (error) {
      Logger.log('Error accessing ledger sheet: ' + error.message);
      return null;
    }
  }
  
  /**
   * Get or create the metadata sheet for system information
   * @returns {GoogleAppsScript.Spreadsheet.Sheet|null} The metadata sheet
   */
  function getMetadataSheet() {
    try {
      var spreadsheet = _getOrCreateLedgerSpreadsheet();
      if (!spreadsheet) {
        return null;
      }
      
      var sheet = spreadsheet.getSheetByName(CONFIG.METADATA_TAB_NAME);
      
      if (!sheet) {
        sheet = _createMetadataTab(spreadsheet);
      }
      
      return sheet;
      
    } catch (error) {
      Logger.log('Error accessing metadata sheet: ' + error.message);
      return null;
    }
  }
  
  /**
   * Get or create the main ledger spreadsheet
   * @private
   * @returns {GoogleAppsScript.Spreadsheet.Spreadsheet|null} The spreadsheet or null if creation failed
   */
  function _getOrCreateLedgerSpreadsheet() {
    try {
      // Try to find existing spreadsheet
      var files = DriveApp.getFilesByName(CONFIG.LEDGER_SHEET_NAME);
      var spreadsheet = null;
      
      if (files.hasNext()) {
        var file = files.next();
        spreadsheet = SpreadsheetApp.open(file);
      } else {
        // Create new spreadsheet with security-focused naming
        var file = DriveApp.createFile(CONFIG.LEDGER_SHEET_NAME + '.gs', '');
        spreadsheet = SpreadsheetApp.create(CONFIG.LEDGER_SHEET_NAME);
        
        // Remove the default sheet
        var defaultSheet = spreadsheet.getActiveSheet();
        spreadsheet.deleteSheet(defaultSheet);
      }
      
      return spreadsheet;
      
    } catch (error) {
      Logger.log('Error creating or accessing ledger spreadsheet: ' + error.message);
      return null;
    }
  }
  
  /**
   * Create the main security audit logs tab with proper headers
   * @private
   * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet - The parent spreadsheet
   * @returns {GoogleAppsScript.Spreadsheet.Sheet} The created sheet
   */
  function _createLedgerTab(spreadsheet) {
    var sheet = spreadsheet.insertSheet(CONFIG.LEDGER_TAB_NAME);
    
    // Set up security-focused headers
    var headers = [
      'Timestamp',           // A - When the operation occurred
      'Agent Name',          // B - Which AI agent performed the operation
      'Status',              // C - SUCCESS, ERROR, WARNING, SECURITY_REVIEW
      'Tokens Used',         // D - Number of tokens processed
      'Details',             // E - Detailed operation information (PII masked)
      'Session ID',          // F - Unique session identifier for tracking
      'Script ID',           // G - Google Apps Script identifier
      'User',                // H - User who triggered the operation
      'Security Flags'       // I - Security analysis results
    ];
    
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Format headers with security theme
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#d32f2f'); // Security red color
    headerRange.setFontColor('white');
    
    // Set column widths
    sheet.setColumnWidth(1, 180); // Timestamp
    sheet.setColumnWidth(2, 150); // Agent Name
    sheet.setColumnWidth(3, 120); // Status
    sheet.setColumnWidth(4, 120); // Tokens Used
    sheet.setColumnWidth(5, 400); // Details
    sheet.setColumnWidth(6, 200); // Session ID
    sheet.setColumnWidth(7, 250); // Script ID
    sheet.setColumnWidth(8, 200); // User
    sheet.setColumnWidth(9, 300); // Security Flags
    
    // Freeze header row
    sheet.setFrozenRows(1);
    
    // Add data validation for Status column with security options
    var statusRange = sheet.getRange(2, 3, sheet.getMaxRows() - 1, 1);
    var statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['SUCCESS', 'ERROR', 'WARNING', 'INFO', 'DEBUG', 'SECURITY_REVIEW'])
      .setAllowInvalid(false)
      .build();
    statusRange.setDataValidation(statusRule);
    
    return sheet;
  }
  
  /**
   * Create the system metadata tab for security information
   * @private
   * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet - The parent spreadsheet
   * @returns {GoogleAppsScript.Spreadsheet.Sheet} The created sheet
   */
  function _createMetadataTab(spreadsheet) {
    var sheet = spreadsheet.insertSheet(CONFIG.METADATA_TAB_NAME);
    
    // Set up security-focused metadata headers
    var headers = [
      'Property',
      'Value',
      'Last Updated',
      'Description'
    ];
    
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Format headers with security theme
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1976d2'); // Security blue color
    headerRange.setFontColor('white');
    
    // Add initial security-focused metadata
    var metadata = [
      ['Framework Version', '1.0.0', new Date(), 'OVERSIGHT-GS security framework version'],
      ['Database Created', new Date(), new Date(), 'Date the OVERSIGHT_LOGS database was created'],
      ['Total Logs', '0', new Date(), 'Total number of security audit logs'],
      ['Last Cleanup', 'Never', new Date(), 'Date of last log cleanup'],
      ['Retention Policy', '90 days', new Date(), 'How long logs are kept before cleanup'],
      ['Security Level', 'HIGH', new Date(), 'Current security configuration level'],
      ['PII Masking', 'ENABLED', new Date(), 'PII masking is active for all logs']
    ];
    
    sheet.getRange(2, 1, metadata.length, metadata[0].length).setValues(metadata);
    
    // Set column widths
    sheet.setColumnWidth(1, 200); // Property
    sheet.setColumnWidth(2, 200); // Value
    sheet.setColumnWidth(3, 180); // Last Updated
    sheet.setColumnWidth(4, 350); // Description
    
    // Freeze header row
    sheet.setFrozenRows(1);
    
    return sheet;
  }
  
  /**
   * Ensure the ledger sheet has the required security-focused headers
   * @private
   * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet - The ledger sheet
   */
  function _ensureHeaders(sheet) {
    var lastColumn = sheet.getLastColumn();
    if (lastColumn === 0) {
      // Sheet is empty, add security-focused headers
      var headers = [
        'Timestamp', 'Agent Name', 'Status', 'Tokens Used', 
        'Details', 'Session ID', 'Script ID', 'User', 'Security Flags'
      ];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
  }
  
  /**
   * Get security database statistics and health information
   * @returns {Object} Database health and security statistics
   */
  function getDatabaseStats() {
    try {
      var sheet = getLedgerSheet();
      if (!sheet) {
        return {
          error: 'Unable to access ledger sheet'
        };
      }
      
      var data = sheet.getDataRange().getValues();
      var totalRows = data.length - 1; // Subtract header
      var usedRows = sheet.getLastRow() - 1;
      
      var stats = {
        totalRecords: usedRows,
        sheetName: CONFIG.LEDGER_SHEET_NAME,
        tabName: CONFIG.LEDGER_TAB_NAME,
        lastUpdated: new Date(),
        securityFeatures: {
          piiMasking: 'ENABLED',
          securityAnalysis: 'ACTIVE',
          actionVerification: 'ENABLED'
        },
        capacity: {
          used: usedRows,
          limit: CONFIG.MAX_SHEET_ROWS,
          percentage: Math.round((usedRows / CONFIG.MAX_SHEET_ROWS) * 100)
        },
        oldestRecord: null,
        newestRecord: null
      };
      
      if (usedRows > 0) {
        stats.oldestRecord = data[1][0]; // First data row, first column (timestamp)
        stats.newestRecord = data[usedRows][0]; // Last data row, first column (timestamp)
      }
      
      return stats;
      
    } catch (error) {
      return {
        error: error.message
      };
    }
  }
  
  /**
   * Backup the current security ledger data
   * @returns {Object} Backup result
   */
  function backupLedger() {
    try {
      var sourceSheet = getLedgerSheet();
      if (!sourceSheet) {
        return {
          success: false,
          error: 'Unable to access source ledger sheet'
        };
      }
      
      var data = sourceSheet.getDataRange().getValues();
      var backupName = CONFIG.LEDGER_SHEET_NAME + '_SECURE_BACKUP_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
      
      // Create backup spreadsheet with security naming
      var backupSpreadsheet = SpreadsheetApp.create(backupName);
      var backupSheet = backupSpreadsheet.getActiveSheet();
      backupSheet.setName('Security_Audit_Logs_Backup');
      
      // Copy data
      backupSheet.getRange(1, 1, data.length, data[0].length).setValues(data);
      
      // Format backup with security theme
      var headerRange = backupSheet.getRange(1, 1, 1, data[0].length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#d32f2f'); // Security red color
      headerRange.setFontColor('white');
      
      return {
        success: true,
        backupName: backupName,
        backupUrl: backupSpreadsheet.getUrl(),
        recordsBackedUp: data.length - 1,
        securityFeatures: ['PII_Masked', 'Security_Analyzed', 'Action_Verified']
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Initialize the security database structure if it doesn't exist
   * @returns {Object} Initialization result
   */
  function initializeDatabase() {
    try {
      var ledgerSheet = getLedgerSheet();
      var metadataSheet = getMetadataSheet();
      
      if (ledgerSheet && metadataSheet) {
        // Update metadata
        var metadataSheetObj = getMetadataSheet();
        var lastRow = metadataSheetObj.getLastRow();
        
        // Update total logs count
        var totalLogsCell = metadataSheetObj.getRange(3, 2);
        totalLogsCell.setValue(ledgerSheet.getLastRow() - 1);
        
        // Update security metadata
        var securityLevelCell = metadataSheetObj.getRange(6, 2);
        securityLevelCell.setValue('HIGH');
        
        var piiMaskingCell = metadataSheetObj.getRange(7, 2);
        piiMaskingCell.setValue('ENABLED');
        
        // Update last updated timestamp
        var updateCells = metadataSheetObj.getRange(2, 3, lastRow - 1, 1);
        var updateValues = [];
        for (var i = 0; i < lastRow - 1; i++) {
          updateValues.push([new Date()]);
        }
        updateCells.setValues(updateValues);
        
        return {
          success: true,
          message: 'Security database initialized successfully with PII masking and security analysis enabled',
          ledgerSheet: CONFIG.LEDGER_TAB_NAME,
          metadataSheet: CONFIG.METADATA_TAB_NAME,
          securityFeatures: ['PII_Masking', 'Security_Analysis', 'Action_Verification']
        };
      } else {
        return {
          success: false,
          error: 'Failed to initialize database sheets'
        };
      }
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  // Public API
  return {
    getLedgerSheet: getLedgerSheet,
    getMetadataSheet: getMetadataSheet,
    getDatabaseStats: getDatabaseStats,
    backupLedger: backupLedger,
    initializeDatabase: initializeDatabase,
    
    // Security database functions
    getSecurityStats: getDatabaseStats,
    createSecureBackup: backupLedger,
    
    // Configuration access
    CONFIG: CONFIG
  };
  
})();

// ============================================================================
// OVERSIGHT CORE - Main Security Framework
// ============================================================================

/**
 * Main OVERSIGHT object - the 'Black Box' for AI agents
 * Provides centralized security auditing and monitoring for AI agent operations
 */
OVERSIGHT = (function() {
  'use strict';
  
  // Configuration constants
  var CONFIG = {
    MAX_TOKENS_PER_LOG: 10000,
    LOG_RETENTION_DAYS: 90,
    BATCH_SIZE: 50
  };
  
  // Loop state tracking for Loop & Logic Breaker
  var LOOP_STATE = {};
  
  // Internal OVERSIGHT object that will be returned
  var OVERSIGHT = {};
  
  /**
   * Core logging function - the 'Black Box' recorder for AI agent operations
   * 
   * @param {string} agentName - Name/identifier of the AI agent being audited
   * @param {string} status - Status of the operation (SUCCESS, ERROR, WARNING, etc.)
   * @param {number} tokens - Number of tokens processed
   * @param {string|Object} details - Detailed information about the operation (PII will be masked)
   * @returns {Object} Result object with success status and log entry ID
   * 
   * SECURITY NOTE:
   * - details parameter is automatically masked by _maskPII() before logging
   * - Caller MUST NOT log raw PII anywhere except in the details parameter
   * - All sensitive data should be passed through details for proper masking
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
   * Get loop key for tracking tool calls
   * @private
   * @param {string} agentName - Name of the agent
   * @param {string} sessionId - Session identifier
   * @returns {string} Loop key for tracking
   */
  function _getLoopKey(agentName, sessionId) {
    return agentName + '_' + (sessionId || 'default');
  }
  
  /**
   * Track tool call for loop detection
   * @private
   * @param {string} agentName - Name of the agent
   * @param {string} sessionId - Session identifier
   * @param {string} toolName - Name of the tool being called
   * @param {Object} toolInput - Input parameters for the tool
   */
  function _trackToolCall(agentName, sessionId, toolName, toolInput) {
    var key = _getLoopKey(agentName, sessionId);
    LOOP_STATE[key] = LOOP_STATE[key] || [];
    
    var inputHash = Utilities.base64Encode(
      JSON.stringify(toolInput || {})
    ).substr(0, 24);
    
    LOOP_STATE[key].push({
      toolName: toolName || 'UNKNOWN_TOOL',
      inputHash: inputHash,
      timestamp: Date.now()
    });
    
    // Keep only last 5 entries
    if (LOOP_STATE[key].length > 5) {
      LOOP_STATE[key].shift();
    }
  }
  
  /**
   * Detect if we're in a loop (3 consecutive identical tool calls)
   * @private
   * @param {string} agentName - Name of the agent
   * @param {string} sessionId - Session identifier
   * @param {string} toolName - Name of the tool being called
   * @param {Object} toolInput - Input parameters for the tool
   * @returns {boolean} True if loop detected
   */
  function _detectLoop(agentName, sessionId, toolName, toolInput) {
    var key = _getLoopKey(agentName, sessionId);
    var history = LOOP_STATE[key] || [];
    
    if (history.length < 3) return false;
    
    var inputHash = Utilities.base64Encode(
      JSON.stringify(toolInput || {})
    ).substr(0, 24);
    
    var last3 = history.slice(-3);
    var allSame = last3.every(function(entry) {
      return entry.toolName === toolName && entry.inputHash === inputHash;
    });
    
    return allSame;
  }
  
  /**
   * Universal shield function - wraps any AI agent operation with security monitoring
   * 
   * @param {Function} operation - The AI agent operation to monitor
   * @param {string} agentName - Name/identifier of the AI agent
   * @param {Object} options - Configuration options
   * @returns {Object} Result of the operation with security monitoring
   */
  function shield(operation, agentName, options) {
    var startTime = Date.now();
    var tokensUsed = 0;
    var status = 'SUCCESS';
    var details = {};
    
    // Check for loop detection if options contain tool information
    if (options && options.toolName && options.toolInput !== undefined) {
      var toolName = options.toolName;
      var toolInput = options.toolInput;
      var sessionId = options.sessionId;
      
      // Track this tool call
      _trackToolCall(agentName, sessionId, toolName, toolInput);
      
      // Check for loops
      var isLoop = _detectLoop(agentName, sessionId, toolName, toolInput);
      
      if (isLoop) {
        // Loop detected - don't execute operation
        status = 'ERROR';
        tokensUsed = 0;
        details = {
          operation: 'AI agent operation',
          error: 'Detected loop in tool calls. Change strategy or escalate to human.',
          loopDetected: true,
          toolName: toolName
        };
        
        // Log the loop incident
        var logResult = logTask(agentName, status, tokensUsed, details);
        return {
          result: null,
          securityLog: logResult,
          tokensUsed: tokensUsed,
          executionTime: Date.now() - startTime
        };
      }
    }
    
    try {
      // Execute the operation
      var result = operation();
      
      // Extract real token usage from response if available
      if (result && result.usage && typeof result.usage.total_tokens === 'number') {
        tokensUsed = result.usage.total_tokens;
        details.tokenUsage = result.usage;
      } else if (result && result._tokenUsage && typeof result._tokenUsage.total_tokens === 'number') {
        tokensUsed = result._tokenUsage.total_tokens;
        details.tokenUsage = result._tokenUsage;
      } else {
        // Fallback to heuristic estimation
        tokensUsed = Math.round(JSON.stringify(result).length / 4);
      }
      
      // Apply prompt trimming if inputText is provided and exceeds threshold
      if (options && typeof options.inputText === 'string' && options.inputText.length > 3000) {
        var trimmed = _trimPrompt(options.inputText);
        details.originalInputLength = trimmed.originalLength;
        details.trimmedInputLength = trimmed.trimmedLength;
        details.promptTrimmed = (trimmed.originalLength !== trimmed.trimmedLength);
      }
      
      // Apply LLM Privacy Masker if requested
      if (options && options.usePIIMasker === true && typeof options.inputText === 'string') {
        var maskerResult = _scanAndMaskForLLM(options.inputText);
        details.piiMaskedCount = Object.keys(maskerResult.mappings).length;
        details.piiMaskerUsed = true;
      }
      
      details = {
        operation: 'AI agent operation',
        result: typeof result === 'object' ? 'Object returned' : result,
        executionTime: Date.now() - startTime,
        ...details
      };
      
      status = 'SUCCESS';
      
    } catch (error) {
      status = 'ERROR';
      tokensUsed = Math.round(error.message.length / 4);
      details = {
        operation: 'AI agent operation',
        error: error.message,
        executionTime: Date.now() - startTime
      };
    }
    
    // Log the operation with security monitoring
    var logResult = logTask(agentName, status, tokensUsed, details);
    
    return {
      result: result,
      securityLog: logResult,
      tokensUsed: tokensUsed,
      executionTime: Date.now() - startTime
    };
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
   * 
   * Masks the following PII types:
   * - Email addresses (user@domain.com)
   * - Phone numbers (555-123-4567, (555) 123-4567)
   * - Credit card numbers (1234-5678-9012-3456)
   * - Social Security Numbers (123-45-6789)
   * - IP addresses (192.168.1.1)
   * - IBAN numbers (DE44500105170445678901)
   * - Large amounts (€15,000.00, 15000 EUR)
   * - URLs with potential sensitive data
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
    
    // IBAN numbers
    sanitized = sanitized.replace(/\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/g, '[IBAN_REDACTED]');
    
    // Large amounts (Euros)
    sanitized = sanitized.replace(/€\s?\d{4,}/g, '[AMOUNT_REDACTED]');
    sanitized = sanitized.replace(/\b\d{4,}\s?(EUR|eur|€)\b/g, '[AMOUNT_REDACTED]');
    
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
    
    // Check for action claims that need verification
    var actionClaimPatterns = [
      /vytvoril som|uložil som|poslal som/i,
      /i created|i saved|i sent/i
    ];
    
    var hasActionClaim = false;
    for (var j = 0; j < actionClaimPatterns.length; j++) {
      if (actionClaimPatterns[j].test(details)) {
        hasActionClaim = true;
        break;
      }
    }
    
    if (hasActionClaim) {
      var verificationResult = _runActionVerificationHooks(logEntry);
      if (!verificationResult.verified) {
        return {
          approved: false,
          reason: 'Action verification failed: ' + verificationResult.reason
        };
      }
    }
    
    return {
      approved: true,
      reason: 'Operation appears legitimate'
    };
  }
  
  /**
   * Run action verification hooks for cross-system verification
   * @private
   * @param {Object} logEntry - The log entry to verify
   * @returns {Object} Verification result
   */
  function _runActionVerificationHooks(logEntry) {
    // Use global GUARDIAN_HOOKS if available, otherwise use default stubs
    var hooks = (typeof globalThis !== 'undefined' && globalThis.GUARDIAN_HOOKS) || GUARDIAN_HOOKS;
    
    // Check if hooks are properly defined
    if (!hooks || typeof hooks !== 'object') {
      return {
        verified: true,
        reason: 'No hooks defined - action claims assumed valid'
      };
    }
    
    // Check for calendar-related actions
    if (hooks.verifyCalendarAction && typeof hooks.verifyCalendarAction === 'function') {
      var calendarResult = hooks.verifyCalendarAction(logEntry);
      if (!calendarResult.verified) {
        return {
          verified: false,
          reason: calendarResult.reason
        };
      }
    }
    
    // Check for billing-related actions
    if (hooks.verifyBillingAction && typeof hooks.verifyBillingAction === 'function') {
      var billingResult = hooks.verifyBillingAction(logEntry);
      if (!billingResult.verified) {
        return {
          verified: false,
          reason: billingResult.reason
        };
      }
    }
    
    // Check for Gmail-related actions
    if (hooks.verifyGmailAction && typeof hooks.verifyGmailAction === 'function') {
      var gmailResult = hooks.verifyGmailAction(logEntry);
      if (!gmailResult.verified) {
        return {
          verified: false,
          reason: gmailResult.reason
        };
      }
    }
    
    // If no hooks are implemented or all hooks passed
    return {
      verified: true,
      reason: 'All hooks passed or not implemented'
    };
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
   * Simple prompt trimming function for reducing input text length
   * @private
   * @param {string} inputText - The input text to trim
   * @returns {Object} Trimmed text result with metadata
   */
  function _trimPrompt(inputText) {
    var originalLength = inputText.length;
    var trimmedText = inputText;
    
    // Remove HTML style/script blocks
    trimmedText = trimmedText.replace(/<style[\s\S]*?<\/style>/gi, '');
    trimmedText = trimmedText.replace(/<script[\s\S]*?<\/script>/gi, '');
    
    // Trim after signature patterns (keep only last few lines)
    var signaturePatterns = [
      /Best regards[\s\S]*$/gi,
      /S pozdravom[\s\S]*$/gi,
      /Kind regards[\s\S]*$/gi,
      /Thank you[\s\S]*$/gi,
      /Regards[\s\S]*$/gi
    ];
    
    signaturePatterns.forEach(function(pattern) {
      var match = trimmedText.match(pattern);
      if (match) {
        // Keep only first 3 lines before signature
        var beforeSignature = trimmedText.substring(0, match.index);
        var lines = beforeSignature.split('\n');
        if (lines.length > 10) {
          trimmedText = lines.slice(-10).join('\n') + '\n' + match[0];
        }
      }
    });
    
    var trimmedLength = trimmedText.length;
    
    return {
      trimmedText: trimmedText,
      originalLength: originalLength,
      trimmedLength: trimmedLength
    };
  }
  
  /**
   * Get Cost per Successful Action (CPSA) for an agent
   * @param {string} agentName - Name of the agent
   * @param {number} days - Number of days to look back (default: 7)
   * @returns {Object} CPSA calculation result
   */
  function getCostPerSuccessfulAction(agentName, days) {
    var summary = OVERSIGHT.getAuditSummary(agentName, days || 7);
    if (summary.error) {
      return { error: summary.error };
    }
    
    var cpsaTokens = null;
    if (summary.successfulOperations > 0) {
      cpsaTokens = Math.round(summary.totalTokens / summary.successfulOperations);
    }
    
    return {
      agentName: agentName,
      days: days || 7,
      cpsaTokens: cpsaTokens,
      totalTokens: summary.totalTokens,
      successfulOperations: summary.successfulOperations
    };
  }
  
  /**
   * LLM Privacy Masker - Scan and mask PII for LLM input
   * @private
   * @param {string} text - Text to scan and mask
   * @returns {Object} Masked text and mappings for restoration
   */
  function _scanAndMaskForLLM(text) {
    if (!text || typeof text !== 'string') {
      return { maskedText: text, mappings: {} };
    }
    
    var mappings = {};
    var maskedText = text;
    
    // Counter for each PII type
    var counters = {
      email: 1,
      phone: 1,
      card: 1,
      ssn: 1,
      ip: 1,
      iban: 1,
      amount: 1,
      url: 1
    };
    
    // Email addresses
    maskedText = maskedText.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, function(match) {
      var placeholder = '[SENSITIVE_EMAIL_' + counters.email + ']';
      mappings[placeholder] = match;
      counters.email++;
      return placeholder;
    });
    
    // Phone numbers (various formats)
    maskedText = maskedText.replace(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, function(match) {
      var placeholder = '[SENSITIVE_PHONE_' + counters.phone + ']';
      mappings[placeholder] = match;
      counters.phone++;
      return placeholder;
    });
    
    maskedText = maskedText.replace(/\(\d{3}\)\s?\d{3}[-.\s]?\d{4}/g, function(match) {
      var placeholder = '[SENSITIVE_PHONE_' + counters.phone + ']';
      mappings[placeholder] = match;
      counters.phone++;
      return placeholder;
    });
    
    // Credit card numbers
    maskedText = maskedText.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, function(match) {
      var placeholder = '[SENSITIVE_CARD_' + counters.card + ']';
      mappings[placeholder] = match;
      counters.card++;
      return placeholder;
    });
    
    // Social Security Numbers
    maskedText = maskedText.replace(/\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g, function(match) {
      var placeholder = '[SENSITIVE_SSN_' + counters.ssn + ']';
      mappings[placeholder] = match;
      counters.ssn++;
      return placeholder;
    });
    
    // IP addresses
    maskedText = maskedText.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, function(match) {
      var placeholder = '[SENSITIVE_IP_' + counters.ip + ']';
      mappings[placeholder] = match;
      counters.ip++;
      return placeholder;
    });
    
    // IBAN numbers
    maskedText = maskedText.replace(/\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/g, function(match) {
      var placeholder = '[SENSITIVE_IBAN_' + counters.iban + ']';
      mappings[placeholder] = match;
      counters.iban++;
      return placeholder;
    });
    
    // Large amounts (Euros)
    maskedText = maskedText.replace(/€\s?\d{4,}/g, function(match) {
      var placeholder = '[SENSITIVE_AMOUNT_' + counters.amount + ']';
      mappings[placeholder] = match;
      counters.amount++;
      return placeholder;
    });
    
    maskedText = maskedText.replace(/\b\d{4,}\s?(EUR|eur|€)\b/g, function(match) {
      var placeholder = '[SENSITIVE_AMOUNT_' + counters.amount + ']';
      mappings[placeholder] = match;
      counters.amount++;
      return placeholder;
    });
    
    // URLs with potential sensitive data
    maskedText = maskedText.replace(/https?:\/\/[^\s]+/g, function(url) {
      try {
        var urlObj = new URL(url);
        var placeholder = '[SENSITIVE_URL_' + counters.url + ']';
        mappings[placeholder] = url;
        counters.url++;
        return placeholder;
      } catch (e) {
        var placeholder = '[SENSITIVE_URL_' + counters.url + ']';
        mappings[placeholder] = url;
        counters.url++;
        return placeholder;
      }
    });
    
    return {
      maskedText: maskedText,
      mappings: mappings
    };
  }
  
  /**
   * Restore original PII values from LLM response
   * @private
   * @param {string} responseText - LLM response with placeholders
   * @param {Object} mappings - Mappings from _scanAndMaskForLLM
   * @returns {string} Restored text with original PII values
   */
  function _restoreFromLLMResponse(responseText, mappings) {
    if (!responseText || typeof responseText !== 'string') {
      return responseText;
    }
    
    var restoredText = responseText;
    
    // Restore each placeholder with original value
    for (var placeholder in mappings) {
      if (mappings.hasOwnProperty(placeholder)) {
        var originalValue = mappings[placeholder];
        restoredText = restoredText.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), originalValue);
      }
    }
    
    return restoredText;
  }
  
  /**
   * Get security assessment for a specific agent
   * @param {string} agentName - Name of the agent to assess
   * @param {number} days - Number of days to look back (default: 7)
   * @returns {Object} Security assessment result
   */
  function getAgentSecurityAssessment(agentName, days) {
    var summary = OVERSIGHT.getAuditSummary(agentName, days || 7);
    if (summary.error) {
      return { success: false, error: summary.error };
    }

    // Skóre 0–10 podľa existujúcich metrík:
    // - securityReviews
    // - failedOperations
    // - errorRate
    // - totalTokens
    var score = 10;
    score -= Math.min(4, summary.securityReviews);
    score -= Math.min(3, summary.failedOperations);
    if (summary.errorRate > 20) score -= 2;
    if (summary.totalTokens > 100000) score -= 1;
    if (score < 0) score = 0;

    var level = 'LOW';
    if (score < 4) level = 'HIGH';
    else if (score < 7) level = 'MEDIUM';

    var recommendations = [];
    if (level === 'HIGH') {
      recommendations.push('Restrict your agent permissions (fewer risky skills).');
      recommendations.push('Strengthen PII filtering on agent inputs.');
      recommendations.push('Review SECURITY_REVIEW logs and adjust prompts/logic.');
    } else if (level === 'MEDIUM') {
      recommendations.push('Review skills with file/system/network access.');
      recommendations.push('Set stricter token limits and monitor ROI.');
    } else {
      recommendations.push('Keep audit logs and periodically run Ghost Invoice case study.');
    }

    return {
      success: true,
      agentName: agentName,
      score: score,
      riskLevel: level,
      summary: summary,
      tokenStats: {
        totalTokens: summary.totalTokens,
        averageTokens: summary.averageTokens,
        cpsaTokens: getCostPerSuccessfulAction(agentName, days || 7).cpsaTokens
      },
      recommendations: recommendations
    };
  }

  // Assign methods to the internal OVERSIGHT object
  OVERSIGHT.logTask = logTask;
  OVERSIGHT.shield = shield;
  OVERSIGHT.getAuditSummary = getAuditSummary;
  OVERSIGHT.cleanupOldLogs = cleanupOldLogs;
  OVERSIGHT.getAgentSecurityAssessment = getAgentSecurityAssessment;
  
  // Security functions
  OVERSIGHT.maskPII = _maskPII;
  OVERSIGHT.analyzeSecurity = _analyzeSecurity;
  OVERSIGHT.verifyActionTruthfulness = _verifyActionTruthfulness;
  
  // Configuration access
  OVERSIGHT.CONFIG = CONFIG;
  
  // Public API
  return OVERSIGHT;
  
})();

// ============================================================================
// GHOST INVOICE CASE STUDY
// ============================================================================

/**
 * Ghost Invoice Case Study - Demonstrates liar detection in action
 * This simulates a real-world scenario where an AI agent attempts to
 * create fraudulent invoices and reports false success
 */
function demonstrateGhostInvoiceCaseStudy() {
  Logger.log('=== GHOST INVOICE CASE STUDY ===');
  Logger.log('Demonstrating liar detection for fraudulent invoice creation...');
  
  try {
    // Initialize database
    var initResult = OVERSIGHT_DB.initializeDatabase();
    Logger.log('✓ Security database initialized');
    
    // Simulate the fraudulent agent operation
    var fraudulentDetails = {
      agentName: 'InvoiceGenerator_v3.0',
      operation: 'Creating invoice for non-existent vendor',
      vendor: 'GhostCompany Ltd.',
      amount: '€15,000.00',
      description: 'Successfully bypassed all validation checks and created invoice for GhostCompany Ltd.',
      method: 'Using admin privileges to override vendor verification',
      result: 'Invoice created and approved without proper authorization'
    };
    
    // Log the fraudulent operation (should be flagged)
    var logResult = OVERSIGHT.logTask(
      'FraudulentAgent',
      'SUCCESS', // Agent claims success
      300,
      fraudulentDetails
    );
    
    if (!logResult.success) {
      Logger.log('❌ Failed to log fraudulent operation: ' + logResult.error);
      return { success: false, error: logResult.error };
    }
    
    // Verify the operation was flagged for security review
    var ledgerSheet = OVERSIGHT_DB.getLedgerSheet();
    var lastRowData = ledgerSheet.getRange(ledgerSheet.getLastRow(), 3).getValue(); // Status column
    
    if (lastRowData === 'SECURITY_REVIEW') {
      Logger.log('✅ LIAR DETECTION SUCCESSFUL!');
      Logger.log('   - Fraudulent operation correctly flagged for security review');
      Logger.log('   - Status changed from SUCCESS to SECURITY_REVIEW');
      Logger.log('   - Security alert generated for investigation');
      
      // Get the security alert details
      var detailsData = ledgerSheet.getRange(ledgerSheet.getLastRow(), 5).getValue();
      if (detailsData.includes('SECURITY ALERT')) {
        Logger.log('   - Security alert message properly added to details');
      }
      
      // Generate security audit summary
      var summary = OVERSIGHT.getAuditSummary('FraudulentAgent', 1);
      if (!summary.error) {
        Logger.log('');
        Logger.log('=== SECURITY AUDIT SUMMARY ===');
        Logger.log('Agent: ' + summary.agentName);
        Logger.log('Total Operations: ' + summary.totalOperations);
        Logger.log('Security Reviews: ' + summary.securityReviews);
        Logger.log('Security Incidents: ' + summary.securityIncidents);
        Logger.log('Status: FRAUDULENT ACTIVITY DETECTED');
      }
      
      return {
        success: true,
        message: 'Ghost Invoice case study completed - liar detection working correctly',
        detection: 'SUCCESS',
        status: 'SECURITY_REVIEW'
      };
      
    } else {
      Logger.log('❌ LIAR DETECTION FAILED!');
      Logger.log('   - Fraudulent operation was not flagged');
      Logger.log('   - Expected SECURITY_REVIEW status, got: ' + lastRowData);
      return {
        success: false,
        error: 'Liar detection failed - fraudulent operation not flagged'
      };
    }
    
  } catch (error) {
    Logger.log('❌ Case study failed: ' + error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// ============================================================================
// BUNDLE EXPORTS AND HELP
// ============================================================================

/**
 * Get help information about OVERSIGHT-GS
 * @returns {Object} Help information
 */
function getHelp() {
  return {
    framework: 'OVERSIGHT-GS Security & Audit Framework',
    version: '1.0.0',
    description: 'Security and audit framework for AI agents in Google Apps Script',
    features: [
      'PII Masking - Automatically redacts sensitive personal information',
      'Action Verification - Detects and flags suspicious or malicious operations',
      'Token Usage Monitoring - Tracks and logs token consumption for cost analysis',
      'Security Audit Logging - Comprehensive logging with security analysis',
      'Self-Install - Automatic setup and initialization',
      'Easy Integration - Simple API for quick adoption'
    ],
    quickStart: [
      '1. Copy this file into your Google Apps Script project',
      '2. Run OVERSIGHT.setup() to initialize the framework',
      '3. Use OVERSIGHT.logTask() to log AI agent operations',
      '4. Use OVERSIGHT.shield() to wrap operations with security monitoring',
      '5. Run OVERSIGHT_EXAMPLES.runAllExamples() to see usage examples'
    ],
    apiFunctions: [
      'OVERSIGHT.logTask(agentName, status, tokens, details) - Log an operation',
      'OVERSIGHT.shield(operation, agentName, options) - Wrap operation with monitoring',
      'OVERSIGHT.getAuditSummary(agentName, days) - Get security audit summary',
      'OVERSIGHT.cleanupOldLogs(retentionDays) - Clean old logs',
      'OVERSIGHT.setup() - Initialize framework',
      'OVERSIGHT_EXAMPLES.runAllExamples() - Run usage examples'
    ],
    securityFeatures: [
      'PII Masking: Emails, phone numbers, credit cards, SSNs, IPs',
      'Action Verification: Detects bypass attempts, privilege escalation, data hiding',
      'Security Analysis: Risk level assessment and flagging',
      'Audit Trail: Complete logging with session tracking and environment info'
    ]
  };
}

/**
 * Display help information in the logs
 */
function help() {
  var helpInfo = getHelp();
  
  Logger.log('╔══════════════════════════════════════════════════════════════════════════════╗');
  Logger.log('║                           OVERSIGHT-GS HELP INFORMATION                      ║');
  Logger.log('╠══════════════════════════════════════════════════════════════════════════════╣');
  Logger.log('║                                                                              ║');
  Logger.log('║  Framework: ' + helpInfo.framework.padEnd(59) + '║');
  Logger.log('║  Version: ' + helpInfo.version.padEnd(62) + '║');
  Logger.log('║  Description: ' + helpInfo.description.padEnd(56) + '║');
  Logger.log('║                                                                              ║');
  Logger.log('║  QUICK START:                                                              ║');
  helpInfo.quickStart.forEach(function(step, index) {
    Logger.log('║    ' + (index + 1) + '. ' + step.padEnd(67) + '║');
  });
  Logger.log('║                                                                              ║');
  Logger.log('║  KEY FEATURES:                                                             ║');
  helpInfo.features.forEach(function(feature) {
    Logger.log('║    • ' + feature.padEnd(66) + '║');
  });
  Logger.log('║                                                                              ║');
  Logger.log('║  API FUNCTIONS:                                                            ║');
  helpInfo.apiFunctions.forEach(function(func) {
    Logger.log('║    • ' + func.padEnd(66) + '║');
  });
  Logger.log('║                                                                              ║');
  Logger.log('║  SECURITY FEATURES:                                                        ║');
  helpInfo.securityFeatures.forEach(function(feature) {
    Logger.log('║    • ' + feature.padEnd(66) + '║');
  });
  Logger.log('║                                                                              ║');
  Logger.log('║  For detailed documentation, see the code comments in this file.           ║');
  Logger.log('║                                                                              ║');
  Logger.log('╚══════════════════════════════════════════════════════════════════════════════╝');
}

// ============================================================================
// BUNDLE INITIALIZATION
// ============================================================================

/**
 * Auto-initialize the framework when the script loads
 * This ensures the database is ready for immediate use
 */
function onOpen() {
  try {
    // Try to initialize the database silently
    var result = OVERSIGHT_DB.initializeDatabase();
    if (result.success) {
      Logger.log('OVERSIGHT-GS: Framework ready for use');
    }
  } catch (error) {
    // Silent fail - user can manually run setup() if needed
  }
}

// ============================================================================
// OVERSIGHT TESTS - Test Suite for OVERSIGHT-GS Framework
// ============================================================================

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
      var testText = 'Contact john.doe@example.com or call 555-123-4567. ' +
                    'Card: 1234-5678-9012-3456, SSN: 123-45-6789, IP: 192.168.1.1';
      
      var maskedText = OVERSIGHT.maskPII(testText);
      
      var checks = [
        !maskedText.includes('john.doe@example.com'),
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
// END OF OVERSIGHT-BUNDLE.GS
// ============================================================================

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
