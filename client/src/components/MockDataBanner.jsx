export default function MockDataBanner({ screenName }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
      <div>
        <span className="font-semibold">Task 1 UI Preview ({screenName}):</span>{' '}
        Displaying static mock data. Live MongoDB &amp; REST API integration is scheduled for Tasks 2–3.
      </div>
      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-medium text-amber-800">
        Mock Data
      </span>
    </div>
  );
}
