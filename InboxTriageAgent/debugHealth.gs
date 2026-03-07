/**
 * Debug function to test checkEnvironmentHealth availability
 * 
 * @global
 */
function debugHealth() {
  try {
    console.log('Testing checkEnvironmentHealth availability...');
    
    // Test if function exists
    if (typeof checkEnvironmentHealth === 'undefined') {
      console.log('ERROR: checkEnvironmentHealth is not defined');
      return {
        success: false,
        error: 'checkEnvironmentHealth function not found'
      };
    }
    
    console.log('checkEnvironmentHealth function found, calling it...');
    var result = checkEnvironmentHealth();
    console.log('checkEnvironmentHealth result:', result);
    
    return {
      success: true,
      result: result
    };
    
  } catch (err) {
    console.log('ERROR in debugHealth:', err.message);
    return {
      success: false,
      error: err.message
    };
  }
}

/**
 * Alternative health check function that doesn't depend on environment_audit.gs
 * 
 * @global
 */
function simpleHealthCheck() {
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

    return health;

  } catch (err) {
    return {
      status: 'CRITICAL',
      issues: ['Health check failed: ' + err.message],
      timestamp: new Date().toISOString()
    };
  }
}