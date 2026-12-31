"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, CreditCard, Package } from "lucide-react";
import { API_URL } from "@/lib/api";

export default function ProductDetailsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id;
  const canceled = searchParams.get("canceled") === "true";

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/products/${id}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || "Product not found.");
          return;
        }
        setProduct(data);
      } catch {
        setError("Server unreachable.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadProduct();
    }
  }, [id]);

  async function handleCheckout() {
    setCheckoutError("");
    setCheckingOut(true);

    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product._id,
          quantity,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        setCheckoutError(data.error || "Could not start checkout.");
        return;
      }

      window.location.href = data.url;
    } catch {
      setCheckoutError("Network error while starting checkout.");
    } finally {
      setCheckingOut(false);
    }
  }

  const maxStock = product?.stock > 0 ? product.stock : 1;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
      <Link
        href="/products"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>

      {canceled && (
        <p
          role="status"
          className="mb-6 rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          Checkout canceled. You can try again whenever you are ready.
        </p>
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-xl bg-muted" />
          <div className="space-y-4 py-4">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-9 w-64 animate-pulse rounded bg-muted" />
            <div className="h-7 w-28 animate-pulse rounded bg-muted" />
            <div className="h-20 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-destructive/40 bg-card p-6 text-sm text-destructive">
          {error}
        </div>
      )}

      {!loading && !error && product && (
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:items-start">
          <div className="aspect-square overflow-hidden rounded-xl border border-border bg-muted">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Package className="h-14 w-14 text-muted-foreground/50" />
              </div>
            )}
          </div>

          <div className="space-y-5 py-1">
            <div className="space-y-2">
              {product.category && (
                <p className="text-sm font-medium text-muted-foreground">
                  {product.category}
                </p>
              )}
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {product.name}
              </h1>
              <p className="text-2xl font-semibold tabular-nums text-foreground">
                ${product.price}
              </p>
              <p className="text-sm tabular-nums text-muted-foreground">
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </p>
            </div>

            {product.description && (
              <p className="max-w-[65ch] border-t border-border pt-5 text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <div className="flex items-center gap-2">
                <label htmlFor="qty" className="text-sm text-muted-foreground">
                  Qty
                </label>
                <input
                  id="qty"
                  type="number"
                  min={1}
                  max={maxStock}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  disabled={product.stock <= 0 || checkingOut}
                  className="h-10 w-20 rounded-md border border-input bg-background px-3 text-sm tabular-nums text-foreground disabled:opacity-50"
                />
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={product.stock <= 0 || checkingOut}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <CreditCard className="h-4 w-4" />
                {checkingOut ? "Redirecting..." : "Buy now"}
              </button>
            </div>

            {checkoutError && (
              <p role="alert" className="text-sm text-destructive">
                {checkoutError}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
