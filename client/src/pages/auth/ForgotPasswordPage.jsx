import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Button, ErrorMessage, Input } from '@/components/common';
import { authService } from '@/services/authService';
import { ROUTES } from '@/constants/routes';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setSentMessage(
        res.message || 'If an account exists for that email, a password reset link has been sent.'
      );
    } catch (err) {
      setError(err.message || 'Unable to process request right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-content">Forgot password?</h1>
      <p className="mt-1.5 text-sm text-content-secondary">
        Enter the email associated with your account and we’ll send a reset link.
      </p>

      {sentMessage ? (
        <div className="mt-6 rounded-control border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{sentMessage}</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && <ErrorMessage message={error} />}
          <Input
            label="Email address"
            type="email"
            leftIcon={Mail}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" loading={loading} className="w-full" size="lg">
            Send reset link
          </Button>
        </form>
      )}

      <Link
        to={ROUTES.LOGIN}
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-content-secondary hover:text-content"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to sign in
      </Link>
    </div>
  );
}
