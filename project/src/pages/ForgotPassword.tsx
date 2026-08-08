import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { Input, Alert, Spinner } from '@/components/ui/AuthFields';
import { useAuth } from '@/context/AuthContext';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setError(null);
    setSuccess(null);
    setFieldError(null);

    if (!email) {
      setFieldError('Email is required');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError('Enter a valid email address');
      return;
    }

    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);

    if (error) {
      setError(error);
      return;
    }
    setSuccess('Password reset link sent! Check your email inbox for instructions.');
  };

  return (
    <AuthLayout title="Reset your password" subtitle="We'll send you a link to reset your password">
      <form onSubmit={handleSubmit} className="space-y-1">
        {error && (
          <div className="mb-4">
            <Alert type="error" message={error} />
          </div>
        )}
        {success && (
          <div className="mb-4">
            <Alert type="success" message={success} />
          </div>
        )}

        <Input
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          error={fieldError}
          icon={Mail}
          autoComplete="email"
        />

        <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2">
          {loading ? <Spinner /> : 'Send reset link'}
        </button>
      </form>

      <Link
        to="/login"
        className="flex items-center justify-center gap-2 mt-6 text-sm text-gray-400 hover:text-accent-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to sign in
      </Link>
    </AuthLayout>
  );
}
