import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import JobForm from '../components/JobForm.jsx';
import { createJob } from '../services/jobService.js';

export default function CreateJobPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setServerError(null);

    try {
      const created = await createJob(payload);
      navigate('/recruiter/dashboard', {
        replace: true,
        state: { successMessage: `Created "${created.title}" successfully.` },
      });
    } catch (err) {
      setServerError({
        message: err?.message || 'Unable to create job listing.',
        details: err?.details || [],
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/recruiter/dashboard"
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            ← Back to Recruiter Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Create Job Listing
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Publish a new role for candidates to discover and apply to.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <JobForm
          submitting={submitting}
          serverError={serverError}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/recruiter/dashboard')}
        />
      </section>
    </div>
  );
}
