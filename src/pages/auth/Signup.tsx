import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Lock, Mail, User, XCircle } from 'lucide-react';
import {
  checkUsernameAvailability,
  evaluatePasswordStrength,
  validateSignupForm,
  type ValidationErrors,
} from '../../utils/validation';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

interface SignupProps {
  onSubmitSignup: (payload: {
    fullName: string;
    username: string;
    email: string;
  }) => void;
  onNavigateLogin: () => void;
}

export const Signup: React.FC<SignupProps> = ({
  onSubmitSignup,
  onNavigateLogin,
}) => {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const usernameStatus = useMemo(
    () => checkUsernameAvailability(username),
    [username]
  );

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(password),
    [password]
  );

  const usernameBadge = useMemo(() => {
    if (usernameStatus === 'available') {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Available
        </span>
      );
    }
    if (usernameStatus === 'taken') {
      return (
        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Already taken
        </span>
      );
    }
    return null;
  }, [usernameStatus]);

  const strengthBarColors: Record<number, string> = {
    0: 'bg-slate-200 dark:bg-slate-700',
    1: 'bg-rose-500',
    2: 'bg-amber-500',
    3: 'bg-blue-500',
    4: 'bg-emerald-500',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateSignupForm({
      fullName,
      username,
      email,
      password,
      confirmPassword,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      onSubmitSignup({
        fullName: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
      });
    }, 550);
  };

  return (
    <div>
      <div className="mb-5">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Create your account
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Register for TechnoKraft Marketing Hub. Email OTP verification is
          required to activate access.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          <Input
            label="Full Name"
            name="fullName"
            autoComplete="name"
            required
            placeholder="Enter your full name"
            value={fullName}
            error={errors.fullName}
            leftIcon={<User className="h-4 w-4" />}
            onChange={(e) => {
              setFullName(e.target.value);
              setErrors((prev) => ({ ...prev, fullName: '' }));
            }}
          />

          <Input
            label="Username"
            name="username"
            autoComplete="username"
            required
            placeholder="Enter your username"
            value={username}
            error={errors.username}
            rightAdornment={usernameBadge}
            leftIcon={<User className="h-4 w-4" />}
            helperText="4–24 characters. Try 'admin' to preview taken state."
            onChange={(e) => {
              setUsername(e.target.value);
              setErrors((prev) => ({ ...prev, username: '' }));
            }}
          />

          <div className="md:col-span-2">
            <Input
              label="Email Address"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Enter your email address"
              value={email}
              error={errors.email}
              leftIcon={<Mail className="h-4 w-4" />}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: '' }));
              }}
            />
          </div>

          <div>
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              enablePasswordToggle
              placeholder="Enter your password"
              value={password}
              error={errors.password}
              leftIcon={<Lock className="h-4 w-4" />}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: '' }));
              }}
            />

            {/* Password Strength Indicator */}
            {password.length > 0 && (
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Password strength
                  </span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {passwordStrength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((segment) => (
                    <div
                      key={segment}
                      className={`h-1.5 rounded-full transition-colors ${
                        passwordStrength.score >= segment
                          ? strengthBarColors[passwordStrength.score]
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <span
                    className={
                      passwordStrength.checks.minLength
                        ? 'inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400'
                        : ''
                    }
                  >
                    {passwordStrength.checks.minLength && (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    )}
                    8+ chars
                  </span>
                  <span
                    className={
                      passwordStrength.checks.hasUppercase &&
                      passwordStrength.checks.hasLowercase
                        ? 'inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400'
                        : ''
                    }
                  >
                    {passwordStrength.checks.hasUppercase &&
                      passwordStrength.checks.hasLowercase && (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      )}
                    Upper & lower
                  </span>
                  <span
                    className={
                      passwordStrength.checks.hasNumber
                        ? 'inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400'
                        : ''
                    }
                  >
                    {passwordStrength.checks.hasNumber && (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    )}
                    Number
                  </span>
                </div>
              </div>
            )}
          </div>

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            enablePasswordToggle
            placeholder="Re-enter your password"
            value={confirmPassword}
            error={errors.confirmPassword}
            leftIcon={<Lock className="h-4 w-4" />}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setErrors((prev) => ({ ...prev, confirmPassword: '' }));
            }}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
        >
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onNavigateLogin}
          className="font-semibold text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
        >
          Login
        </button>
      </p>
    </div>
  );
};

