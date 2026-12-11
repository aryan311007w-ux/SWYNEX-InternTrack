import { Link } from 'react-router-dom';

export default function JobCard({ job, actionLabel = 'View Details', to, onAction }) {
  const tags = job.requirements?.length ? job.requirements : job.skills || [];
  const statusLabel = job.status || (job.isActive ? 'Open' : 'Closed');
  const isOpen = statusLabel === 'Open';
  const postedLabel = job.createdAt ? String(job.createdAt).slice(0, 10) : 'Recently';
  const jobId = job._id || job.id;
  const targetPath = to || (job._id ? `/jobs/${jobId}` : null);

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{job.title}</h3>
            <p className="mt-0.5 text-sm text-slate-600">
              {job.company} · <span className="text-slate-500">{job.location}</span>
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
              isOpen
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {statusLabel}
          </span>
        </div>

        {(job.jobType || typeof job.salary === 'number') && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {job.jobType && (
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                {job.jobType}
              </span>
            )}
            {typeof job.salary === 'number' && job.salary > 0 && (
              <span>Salary: {job.salary.toLocaleString()}</span>
            )}
          </div>
        )}

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {job.description}
        </p>

        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tags.map((item) => (
              <span
                key={item}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>Posted {postedLabel}</span>
        {targetPath ? (
          <Link
            to={targetPath}
            className="font-medium text-indigo-600 hover:text-indigo-700"
          >
            {actionLabel} →
          </Link>
        ) : onAction ? (
          <button
            type="button"
            onClick={() => onAction(job)}
            className="font-medium text-indigo-600 hover:text-indigo-700"
          >
            {actionLabel} →
          </button>
        ) : (
          <span className="font-medium text-slate-400">Preview Card</span>
        )}
      </div>
    </article>
  );
}
