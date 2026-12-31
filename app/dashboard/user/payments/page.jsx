"use client";

import { useEffect, useState } from "react";
import { authFetch, formatBDT, formatDate } from "@/lib/api";
import { STATUS_COLORS } from "@/lib/districts";

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await authFetch("/api/payments/my");
        if (res.ok) setPayments(await res.json());
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Payment History</h1>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading payments...</p>
      ) : payments.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No payments recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-medium text-foreground">{p.cropName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.tranId}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.cardType || "SSLCommerz"}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatBDT(p.amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[p.status] || "bg-muted"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
