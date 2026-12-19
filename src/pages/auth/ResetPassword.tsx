import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import {
  evaluatePasswordStrength,
  validateResetPasswordForm,
  type ValidationErrors,
} from '../../utils/validation';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

interface ResetPasswordProps {
  username: string;
  onResetComplete: () => void;
}

export const ResetPassword: React.FC<ResetPasswordProps> = ({
  username,
  onResetComplete,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const strength = useMemo(
    () => evaluatePasswordStrength(newPassword),
    [newPassword]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateResetPasswordForm({
      newPassword,
      confirmPassword,
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
    }, 500);
  };

  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
          Password reset successful
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Your password for{' '}
          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            @{username}
          </span>{' '}
          has been updated. You can now sign in with your new credentials.
        </p>

        <div className="mt-6">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={onResetComplete}
          >
            Return to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Set new password
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Choose a strong new password for{' '}
          <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
            @{username}
          </span>
          .
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <Input
            label="New Password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            enablePasswordToggle
            placeholder="Enter your new password"
            value={newPassword}
            error={errors.newPassword}
            leftIcon={<Lock className="h-4 w-4" />}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setErrors((prev) => ({ ...prev, newPassword: '' }));
            }}
          />
          {newPassword.length > 0 && (
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Strength:</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {strength.label}
              </span>
            </div>
          )}
        </div>

        <Input
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          enablePasswordToggle
          placeholder="Re-enter your new password"
          value={confirmPassword}
          error={errors.confirmPassword}
          leftIcon={<Lock className="h-4 w-4" />}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setErrors((prev) => ({ ...prev, confirmPassword: '' }));
          }}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
        >
          Reset Password
        </Button>
      </form>
    </div>
  );
};
