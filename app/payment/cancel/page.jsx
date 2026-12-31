"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban } from "lucide-react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const batchId = searchParams.get("batchId");

  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-8">
        <Ban className="mx-auto h-12 w-12 text-amber-500" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">Payment Cancelled</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You cancelled the payment. Nothing was charged.
        </p>
        <Link
          href={batchId ? `/batches/${batchId}` : "/batches"}
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Back to Batch
        </Link>
      </div>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<main className="p-12 text-center text-sm text-muted-foreground">Loading...</main>}>
      <PaymentCancelContent />
    </Suspense>
  );
}
