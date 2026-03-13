type SortBy = "" | "age" | "patient_name";
type SortOrder = "asc" | "desc";

type FiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  medicalIssue: string;
  onMedicalIssueChange: (value: string) => void;
  medicalIssues: string[];
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSortByChange: (value: SortBy) => void;
  onSortOrderChange: (value: SortOrder) => void;
  onReset: () => void;
};

export function Filters({
  search,
  onSearchChange,
  medicalIssue,
  onMedicalIssueChange,
  medicalIssues,
  sortBy,
  sortOrder,
  onSortByChange,
  onSortOrderChange,
  onReset,
}: FiltersProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm backdrop-blur-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Search
          </label>
          <div className="mt-1 flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-inner focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
            <span className="mr-2 text-slate-400">🔍</span>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search patients by name..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Medical issue
            </label>
            <div className="mt-1 flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-inner focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
              <span className="mr-2 text-slate-400">⚕️</span>
              <select
                value={medicalIssue}
                onChange={(e) => onMedicalIssueChange(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-800 outline-none"
              >
                <option value="">All medical issues</option>
                {medicalIssues.map((issue) => (
                  <option key={issue} value={issue}>
                    {issue}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sort by
              </label>
              <div className="mt-1 flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-inner focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
                <span className="mr-2 text-slate-400">⬍</span>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    onSortByChange(e.target.value as SortBy)
                  }
                  className="w-full bg-transparent text-sm text-slate-800 outline-none"
                >
                  <option value="">None</option>
                  <option value="patient_name">Name</option>
                  <option value="age">Age</option>
                </select>
              </div>
            </div>
            <div className="w-28">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Order
              </label>
              <div className="mt-1 flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-inner focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
                <span className="mr-2 text-slate-400">↕</span>
                <select
                  value={sortOrder}
                  onChange={(e) =>
                    onSortOrderChange(e.target.value as SortOrder)
                  }
                  className="w-full bg-transparent text-sm text-slate-800 outline-none"
                >
                  <option value="asc">Asc</option>
                  <option value="desc">Desc</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          ⟳ Reset filters
        </button>
      </div>
    </section>
  );
}

