import React, { useState } from 'react';
import { ArrowLeft, Mail, User } from 'lucide-react';
import {
  validateForgotPasswordForm,
  type ValidationErrors,
} from '../../utils/validation';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

interface ForgotPasswordProps {
  onSendOtp: (payload: { username: string; email: string }) => void;
  onNavigateLogin: () => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({
  onSendOtp,
  onNavigateLogin,
}) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForgotPasswordForm({ username, email });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      onSendOtp({
        username: username.trim(),
        email: email.trim(),
      });
    }, 500);
  };

  return (
    <div>
      <button
        type="button"
        onClick={onNavigateLogin}
        className="mb-4 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Login
      </button>

      <div className="mb-5">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Reset your password
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Enter both your registered username and email address. We will deliver
          a 6-digit verification OTP to your registered email.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Registered Username"
          name="username"
          autoComplete="username"
          required
          placeholder="Enter your registered username"
          value={username}
          error={errors.username}
          leftIcon={<User className="h-4 w-4" />}
          onChange={(e) => {
            setUsername(e.target.value);
            setErrors((prev) => ({ ...prev, username: '' }));
          }}
        />

        <Input
          label="Registered Email Address"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Enter your registered email address"
          value={email}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          helperText="Verification OTP is delivered exclusively via email."
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((prev) => ({ ...prev, email: '' }));
          }}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
        >
          Send OTP
        </Button>
      </form>
    </div>
  );
};
