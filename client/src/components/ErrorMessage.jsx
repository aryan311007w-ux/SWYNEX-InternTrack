export default function ErrorMessage({
  title = 'Something went wrong',
  message,
  details = [],
  onRetry,
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-semibold text-rose-900">{title}</p>
          <p className="text-rose-800">{message}</p>
          {Array.isArray(details) && details.length > 0 && (
            <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-rose-800">
              {details.map((item, index) => (
                <li key={`${item.field || 'err'}-${index}`}>
                  {item.field ? <span className="font-medium">{item.field}: </span> : null}
                  {item.message}
                </li>
              ))}
            </ul>
          )}
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
