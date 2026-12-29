import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AtSign, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { Button, ErrorMessage, Input } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'];
const strengthColors = [
  'bg-rose-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-amber-400',
  'bg-emerald-500',
  'bg-emerald-600',
];

export function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your full name (min 2 characters).';
    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(form.username.trim())) {
      nextErrors.username = '3–30 chars: letters, numbers, _ or -.';
    }
    if (!form.email.includes('@')) nextErrors.email = 'Enter a valid email address.';
    if (strength < 5) {
      nextErrors.password = 'Use 8+ chars with upper, lower, number & special character.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!form.acceptedTerms) {
      nextErrors.acceptedTerms = 'Please accept the terms to continue.';
    }

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      setRegisteredEmail(form.email.trim());
    } catch (err) {
      const fieldErrors = {};
      if (Array.isArray(err.errors)) {
        err.errors.forEach((item) => {
          if (item.field) fieldErrors[item.field] = item.message;
        });
      }
      setErrors(fieldErrors);
      setFormError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (registeredEmail) {
    return (
      <div className="space-y-4 text-center py-2">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-content">Check your email</h1>
        <p className="text-sm leading-relaxed text-content-secondary">
          We created your account for <strong className="text-content">{registeredEmail}</strong>.
          Please click the verification link in your inbox before signing in.
        </p>
        <div className="flex flex-col gap-2.5 pt-2">
          <Link to={ROUTES.VERIFY_EMAIL}>
            <Button variant="secondary" className="w-full">
              Resend verification email
            </Button>
          </Link>
          <Link to={ROUTES.LOGIN}>
            <Button className="w-full">Go to Sign in</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-content">Create your account</h1>
      <p className="mt-1.5 text-sm text-content-secondary">
        Join writers and readers sharing ideas on BlogSphere.
      </p>

      {formError && <ErrorMessage message={formError} className="mt-5" />}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <Input
          label="Full name"
          leftIcon={User}
          placeholder="Elena Rostova"
          value={form.name}
          error={errors.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
        />

        <Input
          label="Username"
          leftIcon={AtSign}
          placeholder="elena_rostova"
          value={form.username}
          error={errors.username}
          onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
        />

        <Input
          label="Email address"
          type="email"
          leftIcon={Mail}
          placeholder="you@example.com"
          value={form.email}
          error={errors.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
        />

        <div className="space-y-2">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            leftIcon={Lock}
            placeholder="8+ chars, A-z, 0-9, symbol"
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
          {form.password && (
            <div className="space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((step) => (
                  <div
                    key={step}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      step <= strength ? strengthColors[strength] : 'bg-surface-muted'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] font-medium text-content-muted">
                Strength: <span className="text-content">{strengthLabels[strength]}</span>
              </p>
            </div>
          )}
        </div>

        <Input
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          leftIcon={Lock}
          placeholder="Repeat your password"
          value={form.confirmPassword}
          error={errors.confirmPassword}
          onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
        />

        <div>
          <label className="flex items-start gap-2.5 text-xs text-content-secondary">
            <input
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={(e) => setForm((p) => ({ ...p, acceptedTerms: e.target.checked }))}
              className="mt-0.5 h-4 w-4 rounded border-line-strong text-primary-600 focus:ring-primary-500"
            />
            <span>
              I agree to BlogSphere’s Terms of Service and Privacy Policy.
            </span>
          </label>
          {errors.acceptedTerms && (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.acceptedTerms}
            </p>
          )}
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-content-secondary">
        Already have an account?{' '}
        <Link
          to={ROUTES.LOGIN}
          className="font-semibold text-primary-600 hover:underline dark:text-primary-300"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
