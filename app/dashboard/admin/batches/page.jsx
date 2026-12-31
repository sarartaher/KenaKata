"use client";

import { useEffect, useState } from "react";
import { authFetch, formatDate } from "@/lib/api";
import { STATUS_COLORS } from "@/lib/districts";

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const qs = status === "all" ? "" : `?status=${status}`;
        const res = await authFetch(`/api/admin/batches${qs}`);
        if (res.ok) setBatches(await res.json());
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">All Harvest Batches</h1>
        <div className="flex gap-2">
          {["all", "open", "dispatched", "delivered", "cancelled"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`h-9 rounded-lg px-3 text-xs font-semibold capitalize ${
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
        <p className="text-sm text-muted-foreground">Loading batches...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Operator</th>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Harvest Date</th>
                <th className="px-4 py-3">Sold / Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {batches.map((b) => (
                <tr key={b._id}>
                  <td className="px-4 py-3 font-medium text-foreground">{b.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{b.farmName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{b.cropName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(b.harvestDate)}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {Math.max(0, b.totalKg - b.availableKg)} / {b.totalKg} kg
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[b.status] || "bg-muted"}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
