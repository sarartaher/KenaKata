"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authFetch, formatBDT } from "@/lib/api";

export default function UserOverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await authFetch("/api/user/stats");
        if (res.ok) setStats(await res.json());
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const cards = [
    { label: "Total Orders", value: stats?.totalOrders ?? 0 },
    { label: "Active Orders", value: stats?.activeOrders ?? 0 },
    { label: "Total Kg Purchased", value: `${stats?.totalKgPurchased ?? 0} kg` },
    { label: "Total Spent", value: formatBDT(stats?.totalSpent ?? 0) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">Buyer Overview</h1>
        <Link
          href="/batches"
          className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Browse Harvests
        </Link>
      </div>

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
