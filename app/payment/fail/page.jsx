"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const batchId = searchParams.get("batchId");

  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-8">
        <XCircle className="mx-auto h-12 w-12 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">Payment Failed</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your payment could not be completed. Nothing was charged to your account.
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

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<main className="p-12 text-center text-sm text-muted-foreground">Loading...</main>}>
      <PaymentFailContent />
    </Suspense>
  );
}
