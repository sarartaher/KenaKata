"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { authFetch, formatBDT } from "@/lib/api";
import { STATUS_COLORS } from "@/lib/districts";

export default function OperatorBatchOrdersPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await authFetch(`/api/batches/${id}/orders`);
        if (res.ok) setData(await res.json());
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  if (loading) return <p className="text-sm text-muted-foreground">Loading batch orders...</p>;
  if (!data) return <p className="text-sm text-destructive">Batch not found or access denied.</p>;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Batches
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-foreground">{data.batch.title}</h1>
        <p className="text-sm text-muted-foreground">Buyer List & Fulfillment Summary</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Orders</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{data.summary.totalOrders}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Kg Sold</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{data.summary.totalKgSold} kg</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Kg Left</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{data.summary.kgLeft} kg</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Batch Revenue</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{formatBDT(data.summary.revenue)}</p>
        </div>
      </div>

      {data.orders.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No orders placed for this batch yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Delivery</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3 font-medium text-foreground">{o.buyerName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{o.buyerPhone}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {o.deliveryAddress}, {o.deliveryDistrict}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{o.quantityKg} kg</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatBDT(o.totalAmount)}</td>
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
