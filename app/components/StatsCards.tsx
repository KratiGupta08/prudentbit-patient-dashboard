type StatsCardsProps = {
  totalPatients: number | null;
  averageAge: number | null;
  mostCommonIssue: string | null;
  isLoading: boolean;
};

export function StatsCards({
  totalPatients,
  averageAge,
  mostCommonIssue,
  isLoading,
}: StatsCardsProps) {
  const formatNumber = (value: number | null) =>
    value === null || Number.isNaN(value) ? "—" : value.toFixed(1);

  return (
    <section className="grid gap-4 rounded-2xl bg-transparent sm:grid-cols-3">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
          👥
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Patients
          </span>
          <span className="mt-1 text-xl font-semibold text-slate-900">
            {isLoading ? "…" : totalPatients ?? "—"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
          🎂
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Average Age
          </span>
          <span className="mt-1 text-xl font-semibold text-slate-900">
            {isLoading ? "…" : formatNumber(averageAge)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
          💊
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Most Common Issue
          </span>
          <span className="mt-1 text-sm font-semibold text-slate-900">
            {isLoading ? "…" : mostCommonIssue ?? "—"}
          </span>
        </div>
      </div>
    </section>
  );
}

