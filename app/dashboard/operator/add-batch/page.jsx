"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { API_URL, authFetch } from "@/lib/api";
import { BD_DISTRICTS } from "@/lib/districts";

export default function AddBatchPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  const [cropId, setCropId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [district, setDistrict] = useState("Rajshahi");
  const [harvestDate, setHarvestDate] = useState("");
  const [totalKg, setTotalKg] = useState("");
  const [pricePerKg, setPricePerKg] = useState("");
  const [minOrderKg, setMinOrderKg] = useState("5");
  const [deliveryCharge, setDeliveryCharge] = useState("120");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [profRes, cropRes] = await Promise.all([
          authFetch("/api/profile"),
          fetch(`${API_URL}/api/crops?active=true`),
        ]);
        if (profRes.ok) {
          const p = await profRes.json();
          setProfile(p);
          if (p.district) setDistrict(p.district);
        }
        if (cropRes.ok) {
          const c = await cropRes.json();
          setCrops(c);
          if (c[0]) setCropId(c[0]._id);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleImageUpload(e) {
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

  async function handleAIDescription() {
    const selectedCrop = crops.find((c) => c._id === cropId);
    if (!selectedCrop) return;
    setGeneratingAI(true);
    try {
      const res = await authFetch("/api/ai/describe-batch", {
        method: "POST",
        body: JSON.stringify({
          cropName: selectedCrop.name,
          district,
          notes: title,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "AI generation failed");
        return;
      }
      setDescription(data.description);
      toast.success("Description generated");
    } catch {
      toast.error("AI generation failed");
    } finally {
      setGeneratingAI(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch("/api/batches", {
        method: "POST",
        body: JSON.stringify({
          cropId,
          title,
          description,
          image,
          district,
          harvestDate,
          totalKg: Number(totalKg),
          pricePerKg: Number(pricePerKg),
          minOrderKg: Number(minOrderKg),
          deliveryCharge: Number(deliveryCharge),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Could not create batch");
        return;
      }
      toast.success("Harvest batch created!");
      router.push("/dashboard/operator/my-batches");
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading...</p>;

  if (profile && !profile.isVerified) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-400/50 bg-amber-50 p-6 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <h1 className="text-lg font-semibold">Verification Required</h1>
            <p className="mt-1 text-sm">
              Your account is waiting for admin verification. You can create batches after you are verified.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Add Harvest Batch</h1>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Operator</label>
            <input readOnly value={profile?.name || ""} className="h-10 w-full rounded-lg border border-border bg-muted px-3 text-sm text-muted-foreground" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Email</label>
            <input readOnly value={profile?.email || ""} className="h-10 w-full rounded-lg border border-border bg-muted px-3 text-sm text-muted-foreground" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Farm / Group</label>
            <input readOnly value={profile?.farmName || ""} className="h-10 w-full rounded-lg border border-border bg-muted px-3 text-sm text-muted-foreground" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="b-crop" className="mb-1 block text-sm font-medium">Crop (active)</label>
            <select
              id="b-crop"
              required
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              {crops.map((c) => (
                <option key={c._id} value={c._id}>{c.name} ({c.category})</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="b-district" className="mb-1 block text-sm font-medium">District</label>
            <select
              id="b-district"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              {BD_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="b-title" className="mb-1 block text-sm font-medium">Batch Title</label>
          <input
            id="b-title"
            type="text"
            required
            placeholder="e.g. Rajshahi Himsagar Mango — Early Harvest"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="b-desc" className="text-sm font-medium">Description</label>
            <button
              type="button"
              disabled={generatingAI}
              onClick={handleAIDescription}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {generatingAI ? "Writing..." : "Write with AI"}
            </button>
          </div>
          <textarea
            id="b-desc"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-input bg-background p-3 text-sm"
          />
        </div>

        <div>
          <label htmlFor="b-img" className="mb-1 block text-sm font-medium">Batch Image</label>
          <div className="flex gap-2">
            <input
              id="b-img"
              type="text"
              placeholder="Paste URL or upload"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm"
            />
            <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-input px-3 text-sm font-medium hover:bg-muted">
              <Upload className="h-4 w-4" />
              <span>{uploading ? "Uploading..." : "Upload"}</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label htmlFor="b-date" className="mb-1 block text-sm font-medium">Harvest Date</label>
            <input
              id="b-date"
              type="date"
              required
              value={harvestDate}
              onChange={(e) => setHarvestDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="b-total" className="mb-1 block text-sm font-medium">Total kg</label>
            <input id="b-total" type="number" required min={1} value={totalKg} onChange={(e) => setTotalKg(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="b-price" className="mb-1 block text-sm font-medium">BDT / kg</label>
            <input id="b-price" type="number" required min={1} value={pricePerKg} onChange={(e) => setPricePerKg(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="b-min" className="mb-1 block text-sm font-medium">Min kg</label>
            <input id="b-min" type="number" required min={1} value={minOrderKg} onChange={(e) => setMinOrderKg(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
          </div>
        </div>

        <div className="max-w-xs">
          <label htmlFor="b-delivery" className="mb-1 block text-sm font-medium">Delivery Charge (BDT)</label>
          <input id="b-delivery" type="number" required min={0} value={deliveryCharge} onChange={(e) => setDeliveryCharge(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Creating..." : "Create Harvest Batch"}
        </button>
      </form>
    </div>
  );
}
