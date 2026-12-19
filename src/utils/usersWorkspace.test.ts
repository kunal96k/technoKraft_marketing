import test from 'node:test';
import assert from 'node:assert/strict';
import { buildUsersDataset } from './moduleRecords';
import {
  applyUserAccountPatch,
  applyUserPasswordReset,
  computeUsersSecuritySummary,
  countGrantedModules,
  createUserRecordRow,
  generateStrongTemporaryPassword,
  getDefaultModuleAccessForRole,
  revokeUserSession,
  toggleUserActiveState,
  toggleUserLockState,
  validateUserAccountForm,
  type UserAccountFormInput,
} from './usersWorkspace';

function makeValidFormInput(
  overrides: Partial<UserAccountFormInput> = {}
): UserAccountFormInput {
  return {
    fullName: 'Vikram Joshi',
    username: 'vikram.joshi',
    email: 'vikram.joshi@tts.net.in',
    mobile: '9823012345',
    designation: 'Campaign Manager',
    department: 'Digital Outreach',
    accountStatus: 'Active',
    isLocked: false,
    lockReason: '',
    twoFactorEnabled: true,
    forcePasswordReset: false,
    password: 'StrongPassword@12',
    confirmPassword: 'StrongPassword@12',
    moduleAccess: getDefaultModuleAccessForRole('Campaign Manager'),
    ...overrides,
  };
}

test('buildUsersDataset includes rich userMeta with credentials and security status', () => {
  const dataset = buildUsersDataset(8, 'Manage operators');
  assert.equal(dataset.rows.length, 8);
  assert.equal(dataset.rows[0].primary, 'Aarav Sharma');
  assert.equal(dataset.rows[0].userMeta?.username, 'aarav.sharma');
  assert.equal(dataset.rows[0].userMeta?.designation, 'Super Admin');
  assert.equal(countGrantedModules(dataset.rows[0].userMeta!.moduleAccess), 8);
  assert.equal(
    dataset.rows.some((r) => r.status === 'Locked' && r.userMeta?.isLocked),
    true
  );
  assert.equal(
    dataset.rows.some((r) => r.status === 'Inactive'),
    true
  );
});

test('validateUserAccountForm enforces required password on create, unique username, and at least one module', () => {
  const existing = buildUsersDataset(6, 'Test').rows;

  const missingPwd = validateUserAccountForm(
    makeValidFormInput({ password: '', confirmPassword: '' }),
    existing
  );
  assert.ok(missingPwd.password);

  const duplicateUsername = validateUserAccountForm(
    makeValidFormInput({ username: 'aarav.sharma' }),
    existing
  );
  assert.ok(duplicateUsername.username?.includes('already assigned'));

  const mismatchPwd = validateUserAccountForm(
    makeValidFormInput({ confirmPassword: 'DifferentPassword@99' }),
    existing
  );
  assert.ok(mismatchPwd.confirmPassword);

  const zeroModules = validateUserAccountForm(
    makeValidFormInput({
      moduleAccess: {
        dashboard: false,
        students: false,
        whatsapp: false,
        email: false,
        reports: false,
        billing: false,
        monitoring: false,
        administration: false,
      },
    }),
    existing
  );
  assert.ok(zeroModules.moduleAccess);

  // Editing an existing user allows blank password and keeps their own username
  const editSelfOk = validateUserAccountForm(
    makeValidFormInput({
      fullName: 'Aarav Sharma',
      username: 'aarav.sharma',
      password: '',
      confirmPassword: '',
    }),
    existing,
    existing[0].id
  );
  assert.deepEqual(editSelfOk, {});
});

test('createUserRecordRow and applyUserAccountPatch persist editable credentials, lock state, and module access', () => {
  const created = createUserRecordRow(makeValidFormInput(), 250, 'Aarav Sharma');
  assert.equal(created.id, 'USR-250');
  assert.equal(created.secondary, '@vikram.joshi · vikram.joshi@tts.net.in');
  assert.equal(created.status, 'Active');
  assert.equal(created.statusTone, 'emerald');
  assert.equal(created.userMeta?.twoFactorEnabled, true);

  const patched = applyUserAccountPatch(created, {
    ...makeValidFormInput({
      fullName: 'Vikram S Joshi',
      username: 'vikram.lead',
      email: 'vikram.lead@tts.net.in',
      isLocked: true,
      lockReason: 'Suspended pending audit',
      password: '',
      confirmPassword: '',
    }),
    resetFailedAttempts: true,
  });

  assert.equal(patched.primary, 'Vikram S Joshi');
  assert.equal(patched.secondary, '@vikram.lead · vikram.lead@tts.net.in');
  assert.equal(patched.status, 'Locked');
  assert.equal(patched.statusTone, 'rose');
  assert.equal(patched.userMeta?.isLocked, true);
  assert.equal(patched.userMeta?.lockReason, 'Suspended pending audit');
  assert.equal(patched.userMeta?.sessionActive, false);
});

test('security actions toggleUserLockState, toggleUserActiveState, applyUserPasswordReset, and revokeUserSession work cleanly', () => {
  const created = createUserRecordRow(makeValidFormInput(), 251, 'Aarav Sharma');
  const activeRow = {
    ...created,
    userMeta: { ...created.userMeta!, sessionActive: true, failedLoginAttempts: 3 },
  };

  const locked = toggleUserLockState(activeRow, true, 'Too many failed logins');
  assert.equal(locked.status, 'Locked');
  assert.equal(locked.statusTone, 'rose');
  assert.equal(locked.userMeta?.isLocked, true);
  assert.equal(locked.userMeta?.sessionActive, false);

  const unlocked = toggleUserLockState(locked, false);
  assert.equal(unlocked.status, 'Active');
  assert.equal(unlocked.statusTone, 'emerald');
  assert.equal(unlocked.userMeta?.isLocked, false);
  assert.equal(unlocked.userMeta?.failedLoginAttempts, 0);

  const deactivated = toggleUserActiveState(unlocked, false);
  assert.equal(deactivated.status, 'Inactive');
  assert.equal(deactivated.statusTone, 'slate');
  assert.equal(deactivated.userMeta?.sessionActive, false);

  const reactivated = toggleUserActiveState(deactivated, true);
  assert.equal(reactivated.status, 'Active');
  assert.equal(reactivated.userMeta?.sessionActive, true);

  const pwdReset = applyUserPasswordReset(reactivated, {
    forceChangeOnNextLogin: true,
  });
  assert.equal(pwdReset.userMeta?.forcePasswordReset, true);
  assert.equal(pwdReset.userMeta?.sessionActive, false);
  assert.equal(pwdReset.userMeta?.failedLoginAttempts, 0);

  const revoked = revokeUserSession(reactivated);
  assert.equal(revoked.userMeta?.sessionActive, false);
});

test('generateStrongTemporaryPassword and computeUsersSecuritySummary return valid results', () => {
  const tempPwd = generateStrongTemporaryPassword(12);
  assert.equal(tempPwd.length, 12);
  assert.equal(/[A-Z]/.test(tempPwd), true);
  assert.equal(/[a-z]/.test(tempPwd), true);
  assert.equal(/[0-9]/.test(tempPwd), true);

  const rows = buildUsersDataset(10, 'Summary test').rows;
  const summary = computeUsersSecuritySummary(rows);
  assert.equal(summary.totalUsers, 10);
  assert.equal(
    summary.activeUsers + summary.lockedUsers + summary.inactiveUsers,
    10
  );
  assert.equal(summary.twoFactorCount > 0, true);
});
