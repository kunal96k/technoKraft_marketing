export interface ValidationErrors {
  [field: string]: string;
}

export type UsernameAvailabilityStatus =
  | 'idle'
  | 'invalid'
  | 'taken'
  | 'available';

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  checks: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

const TAKEN_USERNAMES = new Set([
  'admin',
  'root',
  'technokraft',
  'support',
  'aarav.sharma',
  'marketing.lead',
]);

export function validateUsernameFormat(username: string): string | null {
  const trimmed = username.trim();
  if (!trimmed) {
    return 'Username is required.';
  }
  if (trimmed.length < 4) {
    return 'Username must be at least 4 characters.';
  }
  if (trimmed.length > 24) {
    return 'Username cannot exceed 24 characters.';
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return 'Use only letters, numbers, dots, underscores, or hyphens.';
  }
  return null;
}

export function checkUsernameAvailability(
  username: string
): UsernameAvailabilityStatus {
  const trimmed = username.trim().toLowerCase();
  if (!trimmed) return 'idle';
  if (validateUsernameFormat(trimmed) !== null) return 'invalid';
  if (TAKEN_USERNAMES.has(trimmed)) return 'taken';
  return 'available';
}

export function validateEmailFormat(email: string, required = true): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return required ? 'Email address is required.' : null;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validateMobileNumber(mobile: string): string | null {
  const trimmed = mobile.trim();
  if (!trimmed) {
    return 'Mobile number is required.';
  }
  const digitsOnly = trimmed.replace(/[\s\-()]/g, '');
  if (!/^\+?[0-9]{10,15}$/.test(digitsOnly)) {
    return 'Enter a valid 10 to 15 digit mobile number.';
  }
  return null;
}

export function evaluatePasswordStrength(
  password: string
): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  let score: 0 | 1 | 2 | 3 | 4 = 0;
  let label: PasswordStrengthResult['label'] = 'Too weak';

  if (password.length === 0) {
    score = 0;
    label = 'Too weak';
  } else if (passedCount <= 2 || !checks.minLength) {
    score = 1;
    label = 'Weak';
  } else if (passedCount === 3) {
    score = 2;
    label = 'Fair';
  } else if (passedCount === 4) {
    score = 3;
    label = 'Strong';
  } else {
    score = 4;
    label = 'Very strong';
  }

  return { score, label, checks };
}

export function validateLoginForm(input: {
  username: string;
  password: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};
  const usernameErr = validateUsernameFormat(input.username);
  if (usernameErr) {
    errors.username = usernameErr;
  }
  if (!input.password) {
    errors.password = 'Password is required.';
  } else if (input.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
}

export function validateSignupForm(input: {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!input.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (input.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const usernameErr = validateUsernameFormat(input.username);
  if (usernameErr) {
    errors.username = usernameErr;
  } else if (checkUsernameAvailability(input.username) === 'taken') {
    errors.username = 'This username is already taken. Try another.';
  }

  const emailErr = validateEmailFormat(input.email);
  if (emailErr) {
    errors.email = emailErr;
  }

  const strength = evaluatePasswordStrength(input.password);
  if (!input.password) {
    errors.password = 'Password is required.';
  } else if (strength.score < 2) {
    errors.password =
      'Use at least 8 characters with uppercase, lowercase, and numbers.';
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateForgotPasswordForm(input: {
  username: string;
  email: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};
  const usernameErr = validateUsernameFormat(input.username);
  if (usernameErr) {
    errors.username = usernameErr;
  }
  const emailErr = validateEmailFormat(input.email);
  if (emailErr) {
    errors.email = emailErr;
  }
  return errors;
}

export function validateResetPasswordForm(input: {
  newPassword: string;
  confirmPassword: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};
  const strength = evaluatePasswordStrength(input.newPassword);
  if (!input.newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (strength.score < 2) {
    errors.newPassword =
      'Use at least 8 characters with uppercase, lowercase, and numbers.';
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.';
  } else if (input.confirmPassword !== input.newPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function validateOtpCode(otp: string): string | null {
  const trimmed = otp.trim();
  if (!trimmed) {
    return 'Enter the 6-digit verification code.';
  }
  if (!/^\d{6}$/.test(trimmed)) {
    return 'Verification code must be exactly 6 numeric digits.';
  }
  return null;
}

export function validateProfileEditForm(input: {
  fullName: string;
  username: string;
  email: string;
  mobile: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  const usernameErr = validateUsernameFormat(input.username);
  if (usernameErr) {
    errors.username = usernameErr;
  }
  const emailErr = validateEmailFormat(input.email);
  if (emailErr) {
    errors.email = emailErr;
  }
  const mobileErr = validateMobileNumber(input.mobile);
  if (mobileErr) {
    errors.mobile = mobileErr;
  }
  return errors;
}
