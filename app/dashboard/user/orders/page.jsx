"use client";

import { useEffect, useState } from "react";
import { authFetch, formatBDT, formatDate } from "@/lib/api";
import { STATUS_COLORS } from "@/lib/districts";

const ORDER_FILTERS = ["all", "confirmed", "dispatched", "delivered", "cancelled", "failed"];

export default function UserOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const qs = status === "all" ? "" : `?status=${status}`;
        const res = await authFetch(`/api/orders/my${qs}`);
        if (res.ok) setOrders(await res.json());
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">My Orders</h1>
        <div className="flex flex-wrap gap-2">
          {ORDER_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setStatus(f)}
              className={`h-9 rounded-lg px-3 text-xs font-semibold capitalize transition ${
                status === f
                  ? "bg-primary text-primary-foreground"
                  : "border border-input bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No orders found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Farm</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Harvest Date</th>
                <th className="px-4 py-3">Order Status</th>
                <th className="px-4 py-3">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {o.image && (
                        <img src={o.image} alt="" className="h-10 w-10 rounded-md object-cover" />
                      )}
                      <div>
                        <p className="font-medium text-foreground">{o.batchTitle}</p>
                        <p className="text-xs text-muted-foreground">{o.cropName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{o.farmName}</td>
                  <td className="px-4 py-3 tabular-nums">{o.quantityKg} kg</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatBDT(o.totalAmount)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(o.harvestDate)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[o.status] || "bg-muted"}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[o.paymentStatus] || "bg-muted"}`}>
                      {o.paymentStatus.replace("_", " ")}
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
