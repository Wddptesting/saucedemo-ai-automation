export interface UserTestData {
  username: string;
  password: string;
  description: string;
  expectedStatus: 'success' | 'error';
  expectedError?: string;
}

export const userTests: UserTestData[] = [
  {
    username: 'standard_user',
    password: 'secret_sauce',
    description: 'standard happy path',
    expectedStatus: 'success'
  },
  {
    username: 'locked_out_user',
    password: 'secret_sauce',
    description: 'locked account test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Sorry, this user has been locked out.'
  },
  {
    username: 'problem_user',
    password: 'secret_sauce',
    description: 'problem user test',
    expectedStatus: 'success'
  },
  {
    username: 'performance_glitch_user',
    password: 'secret_sauce',
    description: 'performance glitch user test',
    expectedStatus: 'success'
  },
  {
    username: 'error_user',
    password: 'secret_sauce',
    description: 'error user test',
    expectedStatus: 'success'
  },
  {
    username: 'visual_user',
    password: 'secret_sauce',
    description: 'visual user test',
    expectedStatus: 'success'
  },
  {
    username: 'invalid_user',
    password: 'secret_sauce',
    description: 'invalid username test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Username and password do not match any user in this service'
  },
  {
    username: 'standard_user',
    password: 'wrong_password',
    description: 'wrong password test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Username and password do not match any user in this service'
  },
  {
    username: '',
    password: 'secret_sauce',
    description: 'empty username test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Username is required'
  },
  {
    username: 'standard_user',
    password: '',
    description: 'empty password test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Password is required'
  },
  {
    username: '',
    password: '',
    description: 'empty credentials test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Username is required'
  },
  {
    username: 'special@user',
    password: 'secret_sauce',
    description: 'special characters in username test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Username and password do not match any user in this service'
  },
  {
    username: 'user with spaces',
    password: 'secret_sauce',
    description: 'username with spaces test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Username and password do not match any user in this service'
  },
  {
    username: 'STANDARD_USER',
    password: 'secret_sauce',
    description: 'uppercase username test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Username and password do not match any user in this service'
  },
  {
    username: 'standard_user',
    password: 'SECRET_SAUCE',
    description: 'uppercase password test',
    expectedStatus: 'error',
    expectedError: 'Epic sadface: Username and password do not match any user in this service'
  }
];

export function getSuccessfulLoginTests(): UserTestData[] {
  return userTests.filter(test => test.expectedStatus === 'success');
}

export function getErrorLoginTests(): UserTestData[] {
  return userTests.filter(test => test.expectedStatus === 'error');
}

export function getTestDataByUsername(username: string): UserTestData | undefined {
  return userTests.find(test => test.username === username);
}

export function getValidUsernames(): string[] {
  return getSuccessfulLoginTests().map(test => test.username);
}

export function getInvalidUsernames(): string[] {
  return getErrorLoginTests()
    .filter(test => test.expectedError?.includes('Username'))
    .map(test => test.username);
}

// Validation functions for debugging and data integrity
export function validateUserMatrix(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Check that success users don't have expectedError
  const successUsersWithErrors = userTests.filter(test => 
    test.expectedStatus === 'success' && test.expectedError
  );
  
  if (successUsersWithErrors.length > 0) {
    errors.push(`Found ${successUsersWithErrors.length} success users with expectedError: ${successUsersWithErrors.map(t => t.username).join(', ')}`);
  }
  
  // Check for duplicate usernames
  const usernames = userTests.map(test => test.username);
  const duplicates = usernames.filter((username, index) => usernames.indexOf(username) !== index);
  if (duplicates.length > 0) {
    const uniqueDuplicates = Array.from(new Set(duplicates));
    errors.push(`Found duplicate usernames: ${uniqueDuplicates.join(', ')}`);
  }
  
  // Check that all required fields are present
  const missingFields = userTests.filter(test => 
    !test.username || !test.password || !test.description || !test.expectedStatus
  );
  if (missingFields.length > 0) {
    errors.push(`Found ${missingFields.length} tests with missing required fields`);
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

export function getUserMatrixSummary(): {
  total: number;
  success: number;
  errors: number;
  validUsernames: string[];
  invalidUsernames: string[];
} {
  const summary = {
    total: userTests.length,
    success: getSuccessfulLoginTests().length,
    errors: getErrorLoginTests().length,
    validUsernames: getValidUsernames(),
    invalidUsernames: getInvalidUsernames()
  };
  
  return summary;
}
