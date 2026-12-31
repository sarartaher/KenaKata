"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { authFetch, formatBDT, formatDate } from "@/lib/api";
import { STATUS_COLORS } from "@/lib/districts";

export default function OperatorMyBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState(null); // { type: 'delete' | 'cancel', batch }
  const [editingBatch, setEditingBatch] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTotalKg, setEditTotalKg] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDelivery, setEditDelivery] = useState("");

  async function loadBatches() {
    setLoading(true);
    try {
      const res = await authFetch("/api/batches/operator/mine");
      if (res.ok) setBatches(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBatches();
  }, []);

  async function handleStatusChange(id, nextStatus) {
    try {
      const res = await authFetch(`/api/batches/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Status update failed");
        return;
      }
      toast.success(data.message || `Batch marked ${nextStatus}`);
      setConfirmModal(null);
      loadBatches();
    } catch {
      toast.error("Network error");
    }
  }

  async function handleDelete(id) {
    try {
      const res = await authFetch(`/api/batches/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Delete failed");
        return;
      }
      toast.success("Batch deleted");
      setConfirmModal(null);
      loadBatches();
    } catch {
      toast.error("Network error");
    }
  }

  function startEdit(batch) {
    setEditingBatch(batch);
    setEditTitle(batch.title);
    setEditTotalKg(String(batch.totalKg));
    setEditPrice(String(batch.pricePerKg));
    setEditDelivery(String(batch.deliveryCharge));
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    try {
      const res = await authFetch(`/api/batches/${editingBatch._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: editTitle,
          totalKg: Number(editTotalKg),
          pricePerKg: Number(editPrice),
          deliveryCharge: Number(editDelivery),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Update failed");
        return;
      }
      toast.success("Batch updated");
      setEditingBatch(null);
      loadBatches();
    } catch {
      toast.error("Network error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">My Harvest Batches</h1>
        <Link
          href="/dashboard/operator/add-batch"
          className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Add Batch
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading batches...</p>
      ) : batches.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          You have not created any harvest batches yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Harvest Date</th>
                <th className="px-4 py-3">Sold / Total</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {batches.map((b) => {
                const soldKg = Math.max(0, b.totalKg - b.availableKg);
                return (
                  <tr key={b._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{b.title}</p>
                      <p className="text-xs text-muted-foreground">{b.cropName}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(b.harvestDate)}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {soldKg} / {b.totalKg} kg
                    </td>
                    <td className="px-4 py-3 font-medium tabular-nums">{formatBDT(b.pricePerKg)}/kg</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[b.status] || "bg-muted"}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2 text-xs font-medium">
                        <Link
                          href={`/dashboard/operator/my-batches/${b._id}`}
                          className="text-primary underline"
                        >
                          View Orders
                        </Link>
                        {b.status === "open" && (
                          <>
                            <button type="button" onClick={() => startEdit(b)} className="underline">
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(b._id, "dispatched")}
                              className="text-amber-600 underline"
                            >
                              Mark Dispatched
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmModal({ type: "cancel", batch: b })}
                              className="text-destructive underline"
                            >
                              Cancel Batch
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmModal({ type: "delete", batch: b })}
                              className="text-muted-foreground underline"
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {b.status === "dispatched" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(b._id, "delivered")}
                            className="text-sky-600 underline"
                          >
                            Mark Delivered
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editingBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSaveEdit} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold">Edit Open Batch</h2>
            <div>
              <label className="mb-1 block text-sm font-medium">Title</label>
              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Total kg</label>
                <input type="number" min={1} value={editTotalKg} onChange={(e) => setEditTotalKg(e.target.value)} required className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">BDT/kg</label>
                <input type="number" min={1} value={editPrice} onChange={(e) => setEditPrice(e.target.value)} required className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Delivery</label>
                <input type="number" min={0} value={editDelivery} onChange={(e) => setEditDelivery(e.target.value)} required className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingBatch(null)} className="h-9 rounded-lg border border-input px-4 text-sm">Cancel</button>
              <button type="submit" className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">Save</button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-foreground">
              {confirmModal.type === "cancel" ? "Cancel Harvest Batch?" : "Delete Batch?"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {confirmModal.type === "cancel"
                ? `Cancelling "${confirmModal.batch.title}" will mark all confirmed paid orders as Cancelled with Refund Pending.`
                : `Permanently delete "${confirmModal.batch.title}"? (Only allowed if there are no confirmed orders.)`}
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmModal(null)} className="h-9 rounded-lg border border-input px-4 text-sm">
                Keep
              </button>
              <button
                type="button"
                onClick={() =>
                  confirmModal.type === "cancel"
                    ? handleStatusChange(confirmModal.batch._id, "cancelled")
                    : handleDelete(confirmModal.batch._id)
                }
                className="h-9 rounded-lg bg-destructive px-4 text-sm font-semibold text-white"
              >
                {confirmModal.type === "cancel" ? "Confirm Cancel" : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
