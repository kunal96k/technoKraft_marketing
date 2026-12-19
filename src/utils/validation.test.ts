import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkUsernameAvailability,
  evaluatePasswordStrength,
  validateForgotPasswordForm,
  validateLoginForm,
  validateOtpCode,
  validateProfileEditForm,
  validateResetPasswordForm,
  validateSignupForm,
} from './validation';

test('login validation requires valid username and password', () => {
  const emptyErrors = validateLoginForm({ username: '', password: '' });
  assert.ok(emptyErrors.username);
  assert.ok(emptyErrors.password);

  const validErrors = validateLoginForm({
    username: 'aarav.sharma',
    password: 'Password123',
  });
  assert.deepEqual(validErrors, {});
});

test('username availability flags reserved usernames and invalid formats', () => {
  assert.equal(checkUsernameAvailability(''), 'idle');
  assert.equal(checkUsernameAvailability('ab'), 'invalid');
  assert.equal(checkUsernameAvailability('admin'), 'taken');
  assert.equal(checkUsernameAvailability('aarav.sharma'), 'taken');
  assert.equal(checkUsernameAvailability('priya.deshmukh'), 'available');
});

test('password strength evaluates criteria accurately', () => {
  assert.equal(evaluatePasswordStrength('').score, 0);
  assert.equal(evaluatePasswordStrength('abc123').score, 1);
  assert.equal(evaluatePasswordStrength('Technokraft1').score, 3);
  assert.equal(evaluatePasswordStrength('TechnoKraft@2026').score, 4);
});

test('signup validation enforces matching password and username availability', () => {
  const errors = validateSignupForm({
    fullName: 'Priya Deshmukh',
    username: 'priya.deshmukh',
    email: 'priya@technokraft.edu',
    password: 'Password@2026',
    confirmPassword: 'Password@2025',
  });
  assert.ok(errors.confirmPassword);
  assert.equal(errors.username, undefined);

  const valid = validateSignupForm({
    fullName: 'Priya Deshmukh',
    username: 'priya.deshmukh',
    email: 'priya@technokraft.edu',
    password: 'Password@2026',
    confirmPassword: 'Password@2026',
  });
  assert.deepEqual(valid, {});
});

test('forgot password requires both username and email address', () => {
  const missingUsername = validateForgotPasswordForm({
    username: '',
    email: 'aarav@technokraft.edu',
  });
  assert.ok(missingUsername.username);

  const missingEmail = validateForgotPasswordForm({
    username: 'aarav.sharma',
    email: 'invalid-email',
  });
  assert.ok(missingEmail.email);

  const ok = validateForgotPasswordForm({
    username: 'aarav.sharma',
    email: 'aarav.sharma@technokraft.edu',
  });
  assert.deepEqual(ok, {});
});

test('otp validation requires exactly 6 numeric digits', () => {
  assert.ok(validateOtpCode(''));
  assert.ok(validateOtpCode('12345'));
  assert.ok(validateOtpCode('12a456'));
  assert.equal(validateOtpCode('123456'), null);
});

test('reset password and profile edit validate correctly', () => {
  const resetErr = validateResetPasswordForm({
    newPassword: 'weak',
    confirmPassword: 'other',
  });
  assert.ok(resetErr.newPassword);
  assert.ok(resetErr.confirmPassword);

  const profileOk = validateProfileEditForm({
    fullName: 'Aarav Sharma',
    username: 'aarav.sharma',
    email: 'aarav.sharma@technokraft.edu',
    mobile: '+91 98230 45120',
  });
  assert.deepEqual(profileOk, {});
});
