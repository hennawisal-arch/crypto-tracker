import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet/15 text-violet mb-4">
            <Activity size={22} strokeWidth={2.4} />
          </span>
          <h1 className="font-display text-xl font-semibold text-text">Create your account</h1>
          <p className="text-sm text-text-dim mt-1">Start tracking your crypto in minutes</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-dim mb-1.5">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full rounded-lg border border-border bg-panel-raised px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint outline-none focus:border-violet transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dim mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-border bg-panel-raised px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint outline-none focus:border-violet transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dim mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-lg border border-border bg-panel-raised px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint outline-none focus:border-violet transition-colors"
            />
          </div>

          {error && <p className="text-sm text-coral">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-violet text-base font-medium text-sm py-2.5 hover:bg-violet-dim transition-colors disabled:opacity-50"
          >
            {submitting && <Loader2 size={15} className="animate-spin" />}
            Create account
          </button>
        </form>

        <p className="text-center text-sm text-text-dim mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-violet hover:text-violet-dim font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
