"use client";

import { useEffect, useState } from "react";
import { Plus, Upload } from "lucide-react";
import { toast } from "sonner";
import { API_URL, authFetch } from "@/lib/api";
import { CROP_CATEGORIES } from "@/lib/districts";

export default function AdminCropsPage() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Fruit");
  const [season, setSeason] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function loadCrops() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/crops`);
      if (res.ok) setCrops(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCrops();
  }, []);

  function openNew() {
    setEditingId(null);
    setName("");
    setCategory("Fruit");
    setSeason("");
    setImage("");
    setDescription("");
    setModalOpen(true);
  }

  function openEdit(crop) {
    setEditingId(crop._id);
    setName(crop.name);
    setCategory(crop.category);
    setSeason(crop.season);
    setImage(crop.image || "");
    setDescription(crop.description || "");
    setModalOpen(true);
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast.error(data.error || "Upload failed");
        return;
      }
      setImage(data.url);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/crops/${editingId}` : "/api/crops";
      const method = editingId ? "PATCH" : "POST";
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({ name, category, season, image, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to save crop");
        return;
      }
      toast.success(editingId ? "Crop updated" : "Crop added");
      setModalOpen(false);
      loadCrops();
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(crop) {
    const res = await authFetch(`/api/crops/${crop._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !crop.isActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.message || "Update failed");
      return;
    }
    toast.success(crop.isActive ? "Crop deactivated" : "Crop activated");
    loadCrops();
  }

  async function handleDelete(id) {
    const res = await authFetch(`/api/crops/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.message || "Cannot delete crop");
      setDeleteTarget(null);
      return;
    }
    toast.success("Crop deleted");
    setDeleteTarget(null);
    loadCrops();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">Manage Crops</h1>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          Add Crop
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading crops...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Season</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {crops.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {c.image && (
                        <img src={c.image} alt="" className="h-10 w-10 rounded-md object-cover" />
                      )}
                      <span className="font-medium text-foreground">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.category}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.season}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.isActive ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>
                      {c.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3 text-xs font-medium">
                      <button type="button" onClick={() => openEdit(c)} className="underline">Edit</button>
                      <button type="button" onClick={() => handleToggleActive(c)} className="text-primary underline">
                        {c.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(c)} className="text-destructive underline">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSave} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold">{editingId ? "Edit Crop" : "Add Crop"}</h2>
            <div>
              <label className="mb-1 block text-sm font-medium">Crop Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">
                  {CROP_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Season</label>
                <input required placeholder="e.g. May to July" value={season} onChange={(e) => setSeason(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Image</label>
              <div className="flex gap-2">
                <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="URL or upload" className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm" />
                <label className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-lg border border-input px-3 text-xs font-medium hover:bg-muted">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "..." : "Upload"}</span>
                  <input type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
                </label>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Description</label>
              <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-input bg-background p-2.5 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="h-9 rounded-lg border border-input px-4 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold">Delete Crop?</h2>
            <p className="text-sm text-muted-foreground">
              Delete &quot;{deleteTarget.name}&quot;? Crops used by batches cannot be deleted.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="h-9 rounded-lg border border-input px-4 text-sm">Cancel</button>
              <button type="button" onClick={() => handleDelete(deleteTarget._id)} className="h-9 rounded-lg bg-destructive px-4 text-sm font-semibold text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
