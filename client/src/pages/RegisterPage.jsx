import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { isAuthenticated, user, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRecruiter, setIsRecruiter] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (isAuthenticated && user) {
    const defaultTarget =
      user.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard';
    return <Navigate to={defaultTarget} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError({ message: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError({ message: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8) {
      setError({ message: 'Password must be at least 8 characters long.' });
      return;
    }
    if (isRecruiter && !inviteCode.trim()) {
      setError({ message: 'Recruiter invite code is required to register as a recruiter.' });
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const createdUser = await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
        role: isRecruiter ? 'recruiter' : 'candidate',
        inviteCode: isRecruiter ? inviteCode.trim() : undefined,
      });
      const destination =
        createdUser.role === 'recruiter'
          ? '/recruiter/dashboard'
          : '/candidate/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      setError({
        message: err?.message || 'Unable to register account.',
        details: err?.details || [],
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <h1 className="text-xl font-bold text-slate-900">Create your InternTrack account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Sign up as a candidate to apply for jobs and track your applications.
        </p>

        <div className="mt-5">
          <ErrorMessage
            title="Registration failed"
            message={error?.message}
            details={error?.details}
          />
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              required
              disabled={submitting}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Aarav Sharma"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-slate-700">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              required
              disabled={submitting}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-slate-700">
              Password (min. 8 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              required
              disabled={submitting}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={isRecruiter}
                disabled={submitting}
                onChange={(e) => {
                  setIsRecruiter(e.target.checked);
                  if (error) setError(null);
                }}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Registering as a Recruiter? (Requires invite code)
            </label>

            {isRecruiter && (
              <div className="mt-3">
                <label
                  htmlFor="reg-invite-code"
                  className="block text-xs font-medium text-slate-700"
                >
                  Recruiter Invite Code
                </label>
                <input
                  id="reg-invite-code"
                  type="password"
                  disabled={submitting}
                  value={inviteCode}
                  onChange={(e) => {
                    setInviteCode(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter recruiter invite code"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <LoadingSpinner size="sm" label="Creating account..." />
            ) : isRecruiter ? (
              'Create Recruiter Account'
            ) : (
              'Create Candidate Account'
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
