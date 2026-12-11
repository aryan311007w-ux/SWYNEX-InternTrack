import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import JobForm from '../components/JobForm.jsx';
import SkeletonLoader from '../components/SkeletonLoader.jsx';
import { getJobById, updateJob } from '../services/jobService.js';

export default function EditJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    async function load() {
      try {
        const fetched = await getJobById(id, controller.signal);
        setJob(fetched);
      } catch (err) {
        if (err?.isAborted) return;
        setLoadError({
          message: err?.message || 'Unable to load job for editing.',
          details: err?.details || [],
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [id, reloadKey]);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setServerError(null);

    try {
      const updated = await updateJob(id, payload, { method: 'PUT' });
      navigate('/recruiter/dashboard', {
        replace: true,
        state: { successMessage: `Updated "${updated.title}" successfully.` },
      });
    } catch (err) {
      setServerError({
        message: err?.message || 'Unable to update job listing.',
        details: err?.details || [],
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/recruiter/dashboard"
          className="text-xs font-medium text-indigo-600 hover:underline"
        >
          ← Back to Recruiter Dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Edit Job Listing
        </h1>
      </div>

      {loading ? (
        <SkeletonLoader variant="detail" />
      ) : loadError ? (
        <ErrorMessage
          title="Unable to load job"
          message={loadError.message}
          details={loadError.details}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
          <JobForm
            initialJob={job}
            submitting={submitting}
            serverError={serverError}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/recruiter/dashboard')}
          />
        </section>
      )}
    </div>
  );
}
