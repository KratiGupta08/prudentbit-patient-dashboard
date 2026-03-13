"use client";

import { useEffect, useMemo, useState } from "react";
import type { Patient } from "@/types/patient";
import { PatientCard } from "./components/PatientCard";
import { Filters } from "./components/Filters";
import { StatsCards } from "./components/StatsCards";

type ApiState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "success";
      data: Patient[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };

const PAGE_SIZE = 12;

export default function Home() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [medicalIssue, setMedicalIssue] = useState("");
  const [sortBy, setSortBy] = useState<"" | "age" | "patient_name">("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [apiState, setApiState] = useState<ApiState>({ status: "idle" });

  // Debounce search to avoid firing on every keystroke
  useEffect(() => {
    const handle = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPatients() {
      setApiState({ status: "loading" });

      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (debouncedSearch.trim()) {
        params.set("search", debouncedSearch.trim());
      }

      if (medicalIssue) {
        params.set("medical_issue", medicalIssue);
      }

      if (sortBy) {
        params.set("sortBy", sortBy);
        params.set("sortOrder", sortOrder);
      }

      try {
        const res = await fetch(`/api/patients?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(body?.error || "Failed to load patients");
        }

        const json = (await res.json()) as {
          data: Patient[];
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };

        setApiState({
          status: "success",
          ...json,
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setApiState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Unexpected error loading patients",
        });
      }
    }

    fetchPatients();

    return () => controller.abort();
  }, [page, debouncedSearch, medicalIssue, sortBy, sortOrder]);

  // Derive list of unique medical issues for dropdown
  const medicalIssues = useMemo(() => {
    if (apiState.status !== "success") return [];
    const set = new Set<string>();
    apiState.data.forEach((p) => {
      if (p.medical_issue) {
        set.add(p.medical_issue);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [apiState]);

  const currentPage =
    apiState.status === "success" ? apiState.page : page ?? 1;
  const totalPages =
    apiState.status === "success" ? apiState.totalPages : undefined;

  const isLoading = apiState.status === "loading";

  const stats = useMemo(() => {
    if (apiState.status !== "success" || apiState.data.length === 0) {
      return {
        totalPatients: apiState.status === "success" ? apiState.total : null,
        averageAge: null,
        mostCommonIssue: null,
      };
    }

    const ages = apiState.data.map((p) => p.age);
    const averageAge = ages.reduce((sum, age) => sum + age, 0) / ages.length;

    const issueCounts = new Map<string, number>();
    apiState.data.forEach((p) => {
      if (!p.medical_issue) return;
      issueCounts.set(p.medical_issue, (issueCounts.get(p.medical_issue) ?? 0) + 1);
    });

    let mostCommonIssue: string | null = null;
    let maxCount = 0;
    issueCounts.forEach((count, issue) => {
      if (count > maxCount) {
        maxCount = count;
        mostCommonIssue = issue;
      }
    });

    return {
      totalPatients: apiState.total,
      averageAge,
      mostCommonIssue,
    };
  }, [apiState]);

  const onResetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setMedicalIssue("");
    setSortBy("");
    setSortOrder("asc");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-8 text-slate-900">
      <main className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Patient Management Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and monitor patient records.
            </p>
          </div>
          <div className="flex gap-2 text-xs text-slate-500">
            {apiState.status === "success" && (
              <>
                <span className="rounded-full bg-white/70 px-3 py-1 shadow-sm">
                  Total patients:{" "}
                  <span className="font-medium text-slate-800">
                    {apiState.total}
                  </span>
                </span>
                <span className="hidden rounded-full bg-white/70 px-3 py-1 shadow-sm sm:inline">
                  Page {apiState.page} of {apiState.totalPages}
                </span>
              </>
            )}
          </div>
        </header>

        <StatsCards
          totalPatients={stats.totalPatients}
          averageAge={stats.averageAge}
          mostCommonIssue={stats.mostCommonIssue}
          isLoading={isLoading}
        />

        <Filters
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          medicalIssue={medicalIssue}
          onMedicalIssueChange={(value) => {
            setMedicalIssue(value);
            setPage(1);
          }}
          medicalIssues={medicalIssues}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortByChange={setSortBy}
          onSortOrderChange={setSortOrder}
          onReset={onResetFilters}
        />

        <section className="flex-1">
          {apiState.status === "loading" && (
            <>
              <p className="mb-3 text-sm text-slate-500">Loading patients...</p>
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white/60 p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-32 animate-pulse rounded-2xl bg-slate-100/80"
                  />
                ))}
              </div>
            </>
          )}

          {apiState.status === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50/80 p-6 text-center text-sm text-red-700">
              <p className="font-medium">Something went wrong.</p>
              <p>{apiState.message}</p>
              <button
                type="button"
                onClick={() => setPage((p) => p)}
                className="mt-1 inline-flex items-center rounded-full bg-red-600 px-4 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          )}

          {apiState.status === "success" && (
            <>
              {apiState.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/80 p-8 text-center text-sm text-slate-500">
                  <p className="font-medium text-slate-700">
                    No patients found.
                  </p>
                  <p>Try adjusting your search or filters.</p>
                </div>
              ) : (
                <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
                  {apiState.data.map((patient) => (
                    <PatientCard key={patient.patient_id} patient={patient} />
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        <section className="mt-2 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-xs text-slate-600 shadow-sm">
          <div>
            {typeof totalPages === "number" && totalPages > 0 && (
              <span>
                Page{" "}
                <span className="font-semibold text-slate-800">
                  {currentPage}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">
                  {totalPages}
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isLoading || currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium shadow-sm transition enabled:hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Previous
            </button>
            <button
              type="button"
              disabled={
                isLoading ||
                (typeof totalPages === "number" && currentPage >= totalPages)
              }
              onClick={() =>
                setPage((p) =>
                  typeof totalPages === "number" ? Math.min(totalPages, p + 1) : p + 1,
                )
              }
              className="inline-flex items-center rounded-full bg-sky-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition enabled:hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

