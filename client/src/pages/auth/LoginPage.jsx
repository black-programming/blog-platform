import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button, ErrorMessage, Input } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || ROUTES.DASHBOARD;

  const [form, setForm] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.identifier.trim()) nextErrors.identifier = 'Email or username is required.';
    if (!form.password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    setFormError('');
    setNeedsVerification(false);

    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      await login({
        identifier: form.identifier.trim(),
        password: form.password,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err.message || 'Unable to sign in. Please try again.');
      if (err.code === 'EMAIL_NOT_VERIFIED') {
        setNeedsVerification(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-content">Welcome back</h1>
      <p className="mt-1.5 text-sm text-content-secondary">
        Sign in to continue writing, bookmarking, and joining discussions.
      </p>

      {formError && (
        <div className="mt-5 space-y-2">
          <ErrorMessage message={formError} />
          {needsVerification && (
            <p className="text-xs text-content-secondary">
              Need a new link?{' '}
              <Link
                to={ROUTES.VERIFY_EMAIL}
                className="font-semibold text-primary-600 hover:underline dark:text-primary-300"
              >
                Resend verification email
              </Link>
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <Input
          label="Email or username"
          type="text"
          leftIcon={Mail}
          placeholder="you@example.com or username"
          autoComplete="username"
          value={form.identifier}
          error={errors.identifier}
          onChange={(e) => setForm((p) => ({ ...p, identifier: e.target.value }))}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          leftIcon={Lock}
          placeholder="••••••••"
          autoComplete="current-password"
          value={form.password}
          error={errors.password}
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

        <div className="flex items-center justify-end text-xs">
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="font-semibold text-primary-600 hover:underline dark:text-primary-300"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-content-secondary">
        New to BlogSphere?{' '}
        <Link
          to={ROUTES.REGISTER}
          className="font-semibold text-primary-600 hover:underline dark:text-primary-300"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
