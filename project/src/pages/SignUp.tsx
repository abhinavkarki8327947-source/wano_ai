import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, CheckCircle2 } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { Input, Alert, Spinner } from '@/components/ui/AuthFields';
import { useAuth } from '@/context/AuthContext';

export default function SignUp() {
  const { signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<{
    fullName?: string | null;
    email?: string | null;
    password?: string | null;
    confirm?: string | null;
    agree?: string | null;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!fullName.trim()) e.fullName = 'Full name is required';
    else if (fullName.trim().length < 2) e.fullName = 'Name must be at least 2 characters';
    if (!email) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!confirm) e.confirm = 'Please confirm your password';
    else if (confirm !== password) e.confirm = 'Passwords do not match';
    if (!agree) e.agree = 'You must accept the terms to continue';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setFormError(null);
    setSuccess(null);
    if (!validate()) return;

    setLoading(true);
    const { error } = await signUp(fullName.trim(), email, password);
    setLoading(false);

    if (error) {
      setFormError(error);
      return;
    }
    setSuccess('Account created! Redirecting to your dashboard…');
    setTimeout(() => navigate('/dashboard'), 800);
  };

  const handleGoogle = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setGoogleLoading(false);
      setFormError(error);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Start learning smarter with Wano AI">
      <form onSubmit={handleSubmit} className="space-y-1">
        {formError && (
          <div className="mb-4">
            <Alert type="error" message={formError} />
          </div>
        )}
        {success && (
          <div className="mb-4">
            <Alert type="success" message={success} />
          </div>
        )}

        <Input
          id="fullName"
          label="Full name"
          value={fullName}
          onChange={setFullName}
          placeholder="Jane Doe"
          error={errors.fullName}
          icon={User}
          autoComplete="name"
        />

        <Input
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          error={errors.email}
          icon={Mail}
          autoComplete="email"
        />

        <Input
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="At least 6 characters"
          error={errors.password}
          icon={Lock}
          autoComplete="new-password"
        />

        <Input
          id="confirm"
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={setConfirm}
          placeholder="Re-enter your password"
          error={errors.confirm}
          icon={Lock}
          autoComplete="new-password"
        />

        <label className="flex items-start gap-2.5 cursor-pointer group mt-3 mb-5">
          <div className="relative mt-0.5">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-5 h-5 rounded-md border-2 border-ink-600 peer-checked:bg-accent-500 peer-checked:border-accent-500 transition-all duration-200 flex items-center justify-center">
              {agree && <CheckCircle2 className="w-3.5 h-3.5 text-ink-950" />}
            </div>
          </div>
          <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
            I agree to the{' '}
            <span className="text-accent-400">Terms of Service</span> and{' '}
            <span className="text-accent-400">Privacy Policy</span>
          </span>
        </label>
        {errors.agree && <p className="mt-[-12px] mb-3 text-xs text-red-400">{errors.agree}</p>}

        <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2">
          {loading ? <Spinner /> : 'Create account'}
        </button>
      </form>

      <div className="flex items-center gap-4 my-6">
        <div className="flex-1 h-px bg-ink-700/50" />
        <span className="text-xs text-gray-500 uppercase tracking-wider">or</span>
        <div className="flex-1 h-px bg-ink-700/50" />
      </div>

      <button onClick={handleGoogle} disabled={googleLoading} className="btn-google mb-6">
        {googleLoading ? (
          <Spinner />
        ) : (
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
        )}
        <span>{googleLoading ? 'Connecting…' : 'Sign up with Google'}</span>
      </button>

      <p className="text-center text-sm text-gray-400">
        Already have an account?{' '}
        <Link to="/login" className="text-accent-400 hover:text-accent-300 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
