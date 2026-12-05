import { Link } from 'react-router-dom';
import MockDataBanner from '../components/MockDataBanner.jsx';

export default function AuthPreviewPage({ mode = 'login' }) {
  const isRegister = mode === 'register';

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <MockDataBanner screenName={isRegister ? 'Register Preview' : 'Login Preview'} />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <h1 className="text-xl font-bold text-slate-900">
          {isRegister ? 'Create an InternTrack account' : 'Sign in to InternTrack'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isRegister
            ? 'Select candidate or recruiter role (JWT auth wired in Task 2–3).'
            : 'Access your candidate or recruiter workspace.'}
        </p>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="mt-6 space-y-4"
        >
          {isRegister && (
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Aarav Sharma"
                disabled
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              disabled
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              disabled
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Account Role
              </label>
              <select
                disabled
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
              >
                <option value="candidate">Candidate</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled
            className="w-full cursor-not-allowed rounded-lg bg-indigo-400 px-4 py-2.5 text-sm font-medium text-white"
          >
            {isRegister ? 'Register (Task 3 Integration)' : 'Sign In (Task 3 Integration)'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-indigo-600 hover:underline">
                Log in
              </Link>
            </>
          ) : (
            <>
              New to InternTrack?{' '}
              <Link to="/register" className="font-medium text-indigo-600 hover:underline">
                Create an account
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
