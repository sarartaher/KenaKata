"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, MessageCircle, ShieldCheck } from "lucide-react";
import { API_URL } from "@/lib/api";
import ProductCard from "@/components/products/ProductCard";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch(`${API_URL}/products`);
        if (res.ok) {
          const data = await res.json();
          setProducts(Array.isArray(data) ? data.slice(0, 6) : []);
        }
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  return (
    <main>
      <section className="hero-surface border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Everyday shopping, made simple.
            </h1>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Explore curated products on KenaKata, check out securely with Stripe, or sign in to manage your store.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                <span>Shop products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center rounded-lg border border-input bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Manage store
              </Link>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 border-t border-border pt-8 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 shrink-0 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Secure Stripe checkout
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Role-protected inventory
              </span>
            </div>
            <div className="flex items-center gap-3">
              <MessageCircle className="h-5 w-5 shrink-0 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Built-in AI shopping assistant
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Latest products
          </h2>
          <Link
            href="/products"
            className="text-sm font-medium text-primary underline hover:opacity-80"
          >
            View all
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-border bg-card"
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

        {!loading && products.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">No products yet.</p>
            <Link
              href="/dashboard"
              className="mt-4 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Add first product
            </Link>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
