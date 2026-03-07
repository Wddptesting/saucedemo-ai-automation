/**
 * Force Sync function to test checkEnvironmentHealth availability
 * 
 * @global
 */
function forceSync() {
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
    console.log('ERROR in forceSync:', err.message);
    return {
      success: false,
      error: err.message
    };
  }
}

/**
 * Alternative force sync using simpleHealthCheck
 * 
 * @global
 */
function forceSyncSimple() {
  try {
    console.log('Testing simpleHealthCheck availability...');
    
    // Test if function exists
    if (typeof simpleHealthCheck === 'undefined') {
      console.log('ERROR: simpleHealthCheck is not defined');
      return {
        success: false,
        error: 'simpleHealthCheck function not found'
      };
    }
    
    console.log('simpleHealthCheck function found, calling it...');
    var result = simpleHealthCheck();
    console.log('simpleHealthCheck result:', result);
    
    return {
      success: true,
      result: result
    };
    
  } catch (err) {
    console.log('ERROR in forceSyncSimple:', err.message);
    return {
      success: false,
      error: err.message
    };
  }
}