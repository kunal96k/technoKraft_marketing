import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Lock, User } from 'lucide-react';
import { DEMO_CREDENTIALS } from '../../utils/dashboardData';
import { validateLoginForm, type ValidationErrors } from '../../utils/validation';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

interface LoginProps {
  registeredUsername?: string;
  onLoginSuccess: (username: string) => void;
  onNavigateSignup: () => void;
  onNavigateForgotPassword: () => void;
}

export const Login: React.FC<LoginProps> = ({
  registeredUsername,
  onLoginSuccess,
  onNavigateSignup,
  onNavigateForgotPassword,
}) => {
  const [username, setUsername] = useState(registeredUsername || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const validationErrors = validateLoginForm({ username, password });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      const normalized = username.trim().toLowerCase();
      const validDemoUser =
        normalized === DEMO_CREDENTIALS.username &&
        password === DEMO_CREDENTIALS.password;
      const validNewlyRegistered =
        Boolean(registeredUsername) &&
        normalized === registeredUsername?.toLowerCase() &&
        password.length >= 8;

      if (validDemoUser || validNewlyRegistered) {
        onLoginSuccess(username.trim());
      } else {
        setAuthError(
          'Invalid username or password. Check your credentials or use the demo account below.'
        );
      }
    }, 550);
  };

  const handleFillDemo = () => {
    setUsername(DEMO_CREDENTIALS.username);
    setPassword(DEMO_CREDENTIALS.password);
    setErrors({});
    setAuthError(null);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Sign in to your account
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Enter your TechnoKraft Marketing Hub username and password to access
          the campaign dashboard.
        </p>
      </div>

      {authError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Username"
          name="username"
          autoComplete="username"
          required
          placeholder="Enter your username"
          value={username}
          error={errors.username}
          leftIcon={<User className="h-4 w-4" />}
          onChange={(e) => {
            setUsername(e.target.value);
            setErrors((prev) => ({ ...prev, username: '' }));
            setAuthError(null);
          }}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          enablePasswordToggle
          placeholder="Enter your password"
          value={password}
          error={errors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((prev) => ({ ...prev, password: '' }));
            setAuthError(null);
          }}
        />

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300 select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={onNavigateForgotPassword}
            className="min-h-[40px] text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
          >
            Forgot Password?
          </button>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Login
        </Button>
      </form>

      {/* Mock Demo Credentials Helper */}
      <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              Demo:
            </span>{' '}
            <span className="font-mono">{DEMO_CREDENTIALS.username}</span> ·{' '}
            <span className="font-mono">{DEMO_CREDENTIALS.password}</span>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
          >
            Fill Demo
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
        Don&apos;t have an operator account?{' '}
        <button
          type="button"
          onClick={onNavigateSignup}
          className="font-semibold text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
        >
          Create Account
        </button>
      </p>
    </div>
  );
};
