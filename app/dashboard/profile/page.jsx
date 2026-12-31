"use client";

import { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { authFetch } from "@/lib/api";
import { BD_DISTRICTS } from "@/lib/districts";

export default function ProfilePage() {
  const { data: session } = authClient.useSession();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const res = await authFetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setName(data.name || "");
        setImage(data.image || "");
        setPhone(data.phone || "");
        setDistrict(data.district || "Dhaka");
        setAddress(data.address || "");
        setFarmName(data.farmName || "");
      }
    }
    loadProfile();
  }, []);

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast.error(data.error || "Upload failed");
        return;
      }
      setImage(data.url);
      toast.success("Photo uploaded");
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
      const res = await authFetch("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ name, image, phone, district, address, farmName }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Update failed");
        return;
      }
      // Also update BetterAuth session name/image so Navbar updates without logout
      await authClient.updateUser({ name, image });
      toast.success("Profile updated");
    } catch {
      toast.error("Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  const user = session?.user;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Profile</h1>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-border bg-card p-6"
      >
        <div className="flex items-center gap-4">
          {image ? (
            <img src={image} alt="Profile" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
              {(name || user?.email || "U")[0].toUpperCase()}
            </span>
          )}
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-3.5 text-sm font-medium hover:bg-muted">
            <Upload className="h-4 w-4" />
            <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Email (read-only)</label>
            <input
              type="email"
              readOnly
              value={user?.email || ""}
              className="h-10 w-full rounded-lg border border-border bg-muted px-3 text-sm text-muted-foreground"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Role (read-only)</label>
            <input
              type="text"
              readOnly
              value={user?.role || "user"}
              className="h-10 w-full rounded-lg border border-border bg-muted px-3 text-sm capitalize text-muted-foreground"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="mb-1 block text-sm font-medium text-foreground">Name</label>
            <input
              id="prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="mb-1 block text-sm font-medium text-foreground">Phone</label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
        </div>

        {user?.role === "operator" && (
          <div>
            <label htmlFor="prof-farm" className="mb-1 block text-sm font-medium text-foreground">Farm / Cooperative Name</label>
            <input
              id="prof-farm"
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-district" className="mb-1 block text-sm font-medium text-foreground">District</label>
            <select
              id="prof-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              {BD_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prof-address" className="mb-1 block text-sm font-medium text-foreground">Address</label>
            <input
              id="prof-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
