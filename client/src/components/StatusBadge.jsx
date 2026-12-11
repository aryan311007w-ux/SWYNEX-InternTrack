const STATUS_STYLES = {
  Pending: 'bg-slate-100 text-slate-700 ring-slate-200',
  Reviewed: 'bg-amber-50 text-amber-700 ring-amber-200',
  Shortlisted: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Accepted: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
  Withdrawn: 'bg-slate-100 text-slate-500 ring-slate-200',
  // Legacy Task 1 labels
  Applied: 'bg-slate-100 text-slate-700 ring-slate-200',
  'Under Review': 'bg-amber-50 text-amber-700 ring-amber-200',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Pending;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {status}
    </span>
  );
}
