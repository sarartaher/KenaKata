"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { authFetch, formatBDT } from "@/lib/api";

export default function OperatorOverviewPage() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [profRes, statsRes] = await Promise.all([
          authFetch("/api/profile"),
          authFetch("/api/operator/stats"),
        ]);
        if (profRes.ok) setProfile(await profRes.json());
        if (statsRes.ok) setStats(await statsRes.json());
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const cards = [
    { label: "Total Batches", value: stats?.totalBatches ?? 0 },
    { label: "Open Batches", value: stats?.openBatches ?? 0 },
    { label: "Total Kg Sold", value: `${stats?.totalKgSold ?? 0} kg` },
    { label: "Total Revenue", value: formatBDT(stats?.totalRevenue ?? 0) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Operator Overview</h1>
          {profile?.farmName && (
            <p className="text-sm text-muted-foreground">{profile.farmName}</p>
          )}
        </div>
        {profile?.isVerified && (
          <Link
            href="/dashboard/operator/add-batch"
            className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Add Harvest Batch
          </Link>
        )}
      </div>

      {!loading && profile && !profile.isVerified && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-400/50 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Your account is waiting for admin verification. You can create batches after you are verified.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{c.label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
              {loading ? "—" : c.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
