import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { Button, ErrorMessage, Input } from '@/components/common';
import { authService } from '@/services/authService';
import { ROUTES } from '@/constants/routes';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('Missing reset token. Please use the link from your email.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await authService.resetPassword({
        token,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      setDone(true);
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-content">Set a new password</h1>
      <p className="mt-1.5 text-sm text-content-secondary">
        Choose a strong password (8+ chars, uppercase, lowercase, number, and symbol).
      </p>

      {done ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-start gap-2.5 rounded-control border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <p>Password updated! All previous sessions have been signed out.</p>
          </div>
          <Link to={ROUTES.LOGIN} className="block">
            <Button className="w-full" size="lg">
              Return to sign in
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && <ErrorMessage message={error} />}
          {!token && (
            <ErrorMessage message="No reset token found in the URL. Request a new password reset email." />
          )}
          <Input
            label="New password"
            type={showPassword ? 'text' : 'password'}
            leftIcon={Lock}
            placeholder="8+ chars, A-z, 0-9, symbol"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-content-muted hover:text-content"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />
          <Input
            label="Confirm new password"
            type={showPassword ? 'text' : 'password'}
            leftIcon={Lock}
            placeholder="Repeat your new password"
            value={form.confirmPassword}
            onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
          />
          <Button type="submit" loading={loading} disabled={!token} className="w-full" size="lg">
            Update password
          </Button>
        </form>
      )}
    </div>
  );
}
