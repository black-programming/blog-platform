import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail } from 'lucide-react';
import { Button, ErrorMessage, Input, LoadingSpinner } from '@/components/common';
import { authService } from '@/services/authService';
import { ROUTES } from '@/constants/routes';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [status, setStatus] = useState(token ? 'verifying' : 'idle'); // verifying | success | error | idle
  const [message, setMessage] = useState('');

  const [email, setEmail] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');

  useEffect(() => {
    if (!token) return undefined;
    let active = true;

    (async () => {
      try {
        const res = await authService.verifyEmail(token);
        if (active) {
          setStatus('success');
          setMessage(res.message || 'Email verified successfully!');
        }
      } catch (err) {
        if (active) {
          setStatus('error');
          setMessage(err.message || 'Invalid or expired verification token.');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setResendError('Please enter a valid email address.');
      return;
    }
    setResendError('');
    setResendMessage('');
    setResendLoading(true);
    try {
      const res = await authService.resendVerification(email.trim());
      setResendMessage(
        res.message || 'If an unverified account exists, a new verification link has been sent.'
      );
    } catch (err) {
      setResendError(err.message || 'Unable to resend verification email.');
    } finally {
      setResendLoading(false);
    }
  };

  if (status === 'verifying') {
    return <LoadingSpinner label="Verifying your email address..." />;
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-content">Email Verification</h1>

      {status === 'success' && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-control border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{message}</p>
          </div>
          <Link to={ROUTES.LOGIN} className="block">
            <Button className="w-full" size="lg">
              Sign in to BlogSphere
            </Button>
          </Link>
        </div>
      )}

      {status === 'error' && <ErrorMessage message={message} />}

      {status !== 'success' && (
        <form onSubmit={handleResend} className="space-y-4 pt-1" noValidate>
          <p className="text-sm text-content-secondary">
            Need a new verification link? Enter your email address below.
          </p>
          {resendError && <ErrorMessage message={resendError} />}
          {resendMessage && (
            <div className="rounded-control border border-emerald-200 bg-emerald-50/90 p-3.5 text-sm text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
              {resendMessage}
            </div>
          )}
          <Input
            label="Email address"
            type="email"
            leftIcon={Mail}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" loading={resendLoading} className="w-full">
            Resend verification email
          </Button>
          <p className="text-center text-sm text-content-secondary">
            <Link
              to={ROUTES.LOGIN}
              className="font-semibold text-primary-600 hover:underline dark:text-primary-300"
            >
              Back to Sign in
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
