import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, MailCheck, RefreshCw } from 'lucide-react';
import { DEMO_CREDENTIALS } from '../../utils/dashboardData';
import { validateOtpCode } from '../../utils/validation';
import { Button } from '../../components/common/Button';
import { OtpInput } from '../../components/common/OtpInput';

interface VerifySignupOTPProps {
  email: string;
  username: string;
  fullName: string;
  onVerifiedProceedDashboard: () => void;
  onNavigateLogin: () => void;
  onBackToSignup: () => void;
  onResendToast: () => void;
}

export const VerifySignupOTP: React.FC<VerifySignupOTPProps> = ({
  email,
  username,
  fullName,
  onVerifiedProceedDashboard,
  onNavigateLogin,
  onBackToSignup,
  onResendToast,
}) => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const otpError = validateOtpCode(otp);
    if (otpError) {
      setError(otpError);
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      if (otp === DEMO_CREDENTIALS.otp || otp === '000000') {
        setIsSuccess(true);
      } else {
        setError('Incorrect verification code. Please check and try again.');
      }
    }, 500);
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setCountdown(30);
    setError(undefined);
    onResendToast();
  };

  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
          Registration confirmed
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Welcome, <span className="font-semibold text-slate-900 dark:text-slate-100">{fullName}</span>.
          Your email <span className="font-medium">{email}</span> and username{' '}
          <span className="font-mono font-medium">@{username}</span> are now
          verified.
        </p>

        <div className="mt-6 space-y-2.5">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={onVerifiedProceedDashboard}
          >
            Continue to Dashboard
          </Button>
          <Button
            variant="outline"
            size="md"
            fullWidth
            onClick={onNavigateLogin}
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={onBackToSignup}
        className="mb-4 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to registration
      </button>

      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
          <MailCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
            Verify your email
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            We sent a 6-digit verification code to{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-100 break-all">
              {email}
            </span>
            .
          </p>
        </div>
      </div>

      <form onSubmit={handleVerify} noValidate className="space-y-5">
        <OtpInput
          value={otp}
          error={error}
          onChange={(val) => {
            setOtp(val);
            setError(undefined);
          }}
        />

        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
          <span className="text-slate-600 dark:text-slate-300">
            Demo OTP code:{' '}
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {DEMO_CREDENTIALS.otp}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              setOtp(DEMO_CREDENTIALS.otp);
              setError(undefined);
            }}
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
          >
            Autofill
          </button>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
        >
          Verify Email & Complete Signup
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>Didn&apos;t receive the code?</span>
        <button
          type="button"
          disabled={countdown > 0}
          onClick={handleResend}
          className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-blue-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 dark:text-blue-400 dark:disabled:text-slate-500 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {countdown > 0 ? (
            <span className="tabular-nums">Resend OTP in {countdown}s</span>
          ) : (
            <span>Resend OTP</span>
          )}
        </button>
      </div>
    </div>
  );
};
