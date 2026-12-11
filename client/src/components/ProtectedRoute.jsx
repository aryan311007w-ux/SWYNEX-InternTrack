import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, isAuthenticated, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-slate-600">
        <LoadingSpinner size="md" label="Verifying session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const homeDashboard =
      user?.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard';

    return (
      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-2xs">
        <p className="text-xs font-semibold tracking-wider text-rose-600 uppercase">
          403 · Access Restricted
        </p>
        <h1 className="mt-2 text-lg font-bold text-slate-900">
          Permission required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your account role (<span className="font-medium capitalize">{user?.role}</span>) does not have access to this page.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            to={homeDashboard}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Go to Your Dashboard
          </Link>
          <Link
            to="/jobs"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Browse Jobs
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
