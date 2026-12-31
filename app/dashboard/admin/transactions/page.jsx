"use client";

import { useEffect, useState } from "react";
import { authFetch, formatBDT, formatDate } from "@/lib/api";
import { STATUS_COLORS } from "@/lib/districts";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState([]);
  const [totalValidRevenue, setTotalValidRevenue] = useState(0);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const qs = status === "all" ? "" : `?status=${status}`;
        const res = await authFetch(`/api/admin/payments${qs}`);
        if (res.ok) {
          const data = await res.json();
          setPayments(data.payments || []);
          setTotalValidRevenue(data.totalValidRevenue || 0);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Transactions</h1>
          <p className="mt-1 text-sm font-semibold text-primary">
            Total Valid Revenue: {formatBDT(totalValidRevenue)}
          </p>
        </div>

        <div className="flex gap-2">
          {["all", "VALID", "FAILED", "CANCELLED"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`h-9 rounded-lg px-3 text-xs font-semibold ${
                status === s
                  ? "bg-primary text-primary-foreground"
                  : "border border-input bg-card text-muted-foreground"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading transactions...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Operator</th>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-mono text-xs">{p.tranId}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.buyerEmail}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.operatorEmail}</td>
                  <td className="px-4 py-3 font-medium">{p.cropName}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatBDT(p.amount)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.cardType || "SSLCommerz"}</td>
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
