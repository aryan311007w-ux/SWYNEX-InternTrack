import { useEffect, useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';

const JOB_TYPES = ['Full-time', 'Part-time', 'Internship'];
const JOB_STATUSES = ['Open', 'Closed'];

function buildInitialState(initialJob) {
  return {
    title: initialJob?.title || '',
    company: initialJob?.company || '',
    location: initialJob?.location || '',
    description: initialJob?.description || '',
    salary: initialJob?.salary !== undefined ? String(initialJob.salary) : '0',
    jobType: initialJob?.jobType || 'Full-time',
    requirementsText: Array.isArray(initialJob?.requirements)
      ? initialJob.requirements.join(', ')
      : '',
    status: initialJob?.status || 'Open',
  };
}

export default function JobForm({
  initialJob = null,
  submitting = false,
  serverError = null,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(() => buildInitialState(initialJob));
  const [clientError, setClientError] = useState('');

  useEffect(() => {
    setForm(buildInitialState(initialJob));
    setClientError('');
  }, [initialJob]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (clientError) setClientError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const title = form.title.trim();
    const company = form.company.trim();
    const location = form.location.trim();
    const description = form.description.trim();
    const salaryValue = Number(form.salary === '' ? 0 : form.salary);

    if (title.length < 2) {
      setClientError('Job title must be at least 2 characters.');
      return;
    }
    if (company.length < 2) {
      setClientError('Company name must be at least 2 characters.');
      return;
    }
    if (location.length < 2) {
      setClientError('Location must be at least 2 characters.');
      return;
    }
    if (description.length < 10) {
      setClientError('Description must be at least 10 characters.');
      return;
    }
    if (!Number.isFinite(salaryValue) || salaryValue < 0) {
      setClientError('Salary must be a valid non-negative number.');
      return;
    }

    const requirements = form.requirementsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    onSubmit({
      title,
      company,
      location,
      description,
      salary: salaryValue,
      jobType: form.jobType,
      requirements,
      status: form.status,
    });
  }

  const isEditing = Boolean(initialJob?._id);

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {clientError && <ErrorMessage title="Validation Error" message={clientError} />}
      {!clientError && serverError && (
        <ErrorMessage
          title="Unable to save job"
          message={serverError.message}
          details={serverError.details}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="job-title" className="block text-xs font-medium text-slate-700">
            Job Title *
          </label>
          <input
            id="job-title"
            name="title"
            type="text"
            required
            disabled={submitting}
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Full Stack Developer Intern"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>

        <div>
          <label htmlFor="job-company" className="block text-xs font-medium text-slate-700">
            Company *
          </label>
          <input
            id="job-company"
            name="company"
            type="text"
            required
            disabled={submitting}
            value={form.company}
            onChange={handleChange}
            placeholder="e.g. Swynex Labs"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>

        <div>
          <label htmlFor="job-location" className="block text-xs font-medium text-slate-700">
            Location *
          </label>
          <input
            id="job-location"
            name="location"
            type="text"
            required
            disabled={submitting}
            value={form.location}
            onChange={handleChange}
            placeholder="e.g. Remote or Bengaluru"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>

        <div>
          <label htmlFor="job-salary" className="block text-xs font-medium text-slate-700">
            Salary (Annual / Stipend)
          </label>
          <input
            id="job-salary"
            name="salary"
            type="number"
            min="0"
            step="1"
            disabled={submitting}
            value={form.salary}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>

        <div>
          <label htmlFor="job-type" className="block text-xs font-medium text-slate-700">
            Job Type *
          </label>
          <select
            id="job-type"
            name="jobType"
            disabled={submitting}
            value={form.jobType}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="job-status" className="block text-xs font-medium text-slate-700">
            Status
          </label>
          <select
            id="job-status"
            name="status"
            disabled={submitting}
            value={form.status}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          >
            {JOB_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="job-requirements" className="block text-xs font-medium text-slate-700">
          Requirements (comma-separated)
        </label>
        <input
          id="job-requirements"
          name="requirements"
          type="text"
          disabled={submitting}
          value={form.requirementsText}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, requirementsText: e.target.value }));
            if (clientError) setClientError('');
          }}
          placeholder="e.g. React, Node.js, MongoDB"
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
        />
      </div>

      <div>
        <label htmlFor="job-description" className="block text-xs font-medium text-slate-700">
          Description *
        </label>
        <textarea
          id="job-description"
          name="description"
          rows={4}
          required
          disabled={submitting}
          value={form.description}
          onChange={handleChange}
          placeholder="Describe responsibilities, expectations, and team context..."
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
        />
      </div>

      <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-100 pt-4">
        {onCancel && (
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <LoadingSpinner size="sm" label={isEditing ? 'Saving...' : 'Creating...'} />
          ) : isEditing ? (
            'Save Changes'
          ) : (
            'Create Job'
          )}
        </button>
      </div>
    </form>
  );
}
