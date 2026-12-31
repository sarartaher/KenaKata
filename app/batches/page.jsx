"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { API_URL } from "@/lib/api";
import { BD_DISTRICTS, CROP_CATEGORIES } from "@/lib/districts";
import BatchCard from "@/components/batches/BatchCard";

function BatchesBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "all";
  const district = searchParams.get("district") || "all";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [batches, setBatches] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  function updateQuery(nextParams) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(nextParams)) {
      if (!value || value === "all" || (key === "page" && Number(value) === 1)) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }
    const qs = params.toString();
    router.push(qs ? `/batches?${qs}` : "/batches");
  }

  useEffect(() => {
    async function loadBatches() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        params.set("status", "open");
        params.set("limit", "9");
        params.set("page", String(page));
        if (search) params.set("search", search);
        if (category !== "all") params.set("category", category);
        if (district !== "all") params.set("district", district);
        if (sort !== "newest") params.set("sort", sort);

        const res = await fetch(`${API_URL}/api/batches?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || "Could not load harvest batches.");
          return;
        }
        setBatches(data.batches || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } catch {
        setError("Server unreachable.");
      } finally {
        setLoading(false);
      }
    }

    loadBatches();
  }, [search, category, district, sort, page]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateQuery({ search: searchInput.trim(), page: 1 });
  }

  const hasFilters =
    search !== "" || category !== "all" || district !== "all" || sort !== "newest";

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Harvest Batches
          </h1>
          {!loading && !error && (
            <p className="text-sm tabular-nums text-muted-foreground">
              {total} {total === 1 ? "batch" : "batches"} found
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <form onSubmit={handleSearchSubmit} className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search batch or crop name..."
              aria-label="Search batches"
              className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-20 text-sm text-foreground"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 h-7 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground"
            >
              Search
            </button>
          </form>

          <select
            value={category}
            onChange={(e) => updateQuery({ category: e.target.value, page: 1 })}
            aria-label="Filter by crop category"
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground"
          >
            <option value="all">All Categories</option>
            {CROP_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={district}
            onChange={(e) => updateQuery({ district: e.target.value, page: 1 })}
            aria-label="Filter by district"
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground"
          >
            <option value="all">All Districts</option>
            {BD_DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => updateQuery({ sort: e.target.value, page: 1 })}
            aria-label="Sort batches"
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground"
          >
            <option value="newest">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="harvest-asc">Harvest Date: Soonest</option>
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={() => router.push("/batches")}
            className="text-sm font-medium text-primary underline"
          >
            Reset all filters
          </button>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="aspect-[16/10] animate-pulse bg-muted" />
              <div className="space-y-2.5 p-5">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-10 w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-destructive/40 bg-card p-6 text-sm text-destructive">
          {error}
        </div>
      )}

      {!loading && !error && batches.length === 0 && (
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
          No harvest batches match your filters.
        </div>
      )}

      {!loading && !error && batches.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, idx) => (
              <BatchCard key={batch._id} batch={batch} index={idx} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateQuery({ page: page - 1 })}
                className="inline-flex h-9 items-center rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateQuery({ page: p })}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium ${
                    p === page
                      ? "bg-primary text-primary-foreground"
                      : "border border-input bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => updateQuery({ page: page + 1 })}
                className="inline-flex h-9 items-center rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-sm text-muted-foreground">Loading harvest batches...</p>
        </main>
      }
    >
      <BatchesBrowser />
    </Suspense>
  );
}
