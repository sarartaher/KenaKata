"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { authFetch, formatBDT } from "@/lib/api";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId");
  const oversold = searchParams.get("oversold") === "true";
  const [order, setOrder] = useState(null);

  useEffect(() => {
    async function loadOrder() {
      if (!tranId) return;
      try {
        const res = await authFetch(`/api/orders/by-tran/${encodeURIComponent(tranId)}`);
        if (res.ok) {
          setOrder(await res.json());
        }
      } catch {
        setOrder(null);
      }
    }
    loadOrder();
  }, [tranId]);

  return (
    <main className="mx-auto max-w-md px-4 py-20 sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        {oversold ? (
          <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />
        ) : (
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
        )}

        <h1 className="mt-4 text-2xl font-bold text-foreground">
          {oversold ? "Batch Sold Out — Refund Pending" : "Pre-order Confirmed"}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {oversold
            ? "Your payment was received, but the remaining kg sold out just before confirmation. Your order has been marked Refund Pending."
            : "Your payment has been validated with SSLCommerz and your harvest pre-order is confirmed."}
        </p>

        <div className="mt-6 space-y-2 rounded-xl border border-border bg-muted/40 p-4 text-left text-sm">
          {order && (
            <>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Batch</span>
                <span className="font-medium text-foreground">{order.batchTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Quantity</span>
                <span className="font-medium tabular-nums">{order.quantityKg} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-semibold tabular-nums">{formatBDT(order.totalAmount)}</span>
              </div>
            </>
          )}
          {tranId && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono text-xs text-foreground">{tranId}</span>
            </div>
          )}
        </div>

        <Link
          href="/dashboard/user/orders"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Go to My Orders
        </Link>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<main className="p-12 text-center text-sm text-muted-foreground">Loading...</main>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
