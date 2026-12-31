"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { API_URL } from "@/lib/api";
import ProductCard from "@/components/products/ProductCard";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/products`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not load products.");
        return;
      }
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setError("Server unreachable.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const categories = ["All"];
  for (const item of products) {
    if (item.category && !categories.includes(item.category)) {
      categories.push(item.category);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = products.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      !query ||
      (item.name || "").toLowerCase().includes(query) ||
      (item.category || "").toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const isFiltered = query !== "" || selectedCategory !== "All";

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Products
          </h1>
          {!loading && !error && (
            <p className="mt-1 text-sm tabular-nums text-muted-foreground">
              {filtered.length} of {products.length}{" "}
              {products.length === 1 ? "product" : "products"}
              {isFiltered && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("All");
                  }}
                  className="ml-3 font-medium text-foreground underline hover:opacity-80"
                >
                  Clear filters
                </button>
              )}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground sm:w-auto"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="aspect-[4/3] animate-pulse bg-muted" />
              <div className="space-y-2.5 p-5">
                <div className="h-3 w-20 animate-pulse rounded bg-muted" />
                <div className="h-5 w-40 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-destructive/40 bg-card p-5 text-sm">
          <p className="text-destructive">{error}</p>
          <button
            type="button"
            onClick={loadProducts}
            className="inline-flex h-9 items-center rounded-md border border-input bg-background px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No products found.
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
