/**
 * OVERSIGHT_DB - Database management for the OVERSIGHT-GS security & audit framework
 * 
 * This file contains functions to manage the Google Sheet database ('OVERSIGHT_LOGS')
 * that serves as the persistent storage for all security audit logs and agent monitoring data.
 * 
 * Focus: Security & Audit for OpenClaw Community
 * Priority: Secure logging and data protection
 * 
 * @author OVERSIGHT-GS Framework
 * @version 1.0.0
 */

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