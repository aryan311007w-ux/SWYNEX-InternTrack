export default function JobCard({ job, actionLabel = 'View Details', onAction }) {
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
              job.isActive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {job.isActive ? 'Active' : 'Closed'}
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {job.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {job.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>Posted {job.createdAt}</span>
        {onAction ? (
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
