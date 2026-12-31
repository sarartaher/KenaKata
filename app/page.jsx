"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, CreditCard, Sprout, Truck } from "lucide-react";
import { API_URL } from "@/lib/api";
import BatchCard from "@/components/batches/BatchCard";

const HOW_IT_WORKS = [
  {
    icon: Sprout,
    title: "Choose a Harvest",
    text: "Browse upcoming harvest batches directly from verified farmer groups across Bangladesh.",
  },
  {
    icon: CheckCircle2,
    title: "Pre-order in kg",
    text: "Reserve the exact quantity you need before the crop is picked at transparent farm-gate prices.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    text: "Complete payment in BDT via SSLCommerz so farmers get fair working capital before harvest.",
  },
  {
    icon: Truck,
    title: "Delivered After Harvest",
    text: "Track your batch from Open to Dispatched to Delivered right from your buyer dashboard.",
  },
];

export default function HomePage() {
  const [batches, setBatches] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [batchRes, cropRes] = await Promise.all([
          fetch(`${API_URL}/api/batches?status=open&availableOnly=true&limit=6`),
          fetch(`${API_URL}/api/crops?active=true`),
        ]);

        if (batchRes.ok) {
          const batchData = await batchRes.json();
          setBatches(batchData.batches || []);
        }
        if (cropRes.ok) {
          const cropData = await cropRes.json();
          setCrops(Array.isArray(cropData) ? cropData.slice(0, 6) : []);
        }
      } catch {
        setBatches([]);
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, []);

  return (
    <main>
      <section className="hero-surface border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Pre-order This Season&apos;s Harvest, Straight From the Farmer.
            </h1>
            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Reserve fresh mangoes, lychees, aromatic rice, and raw honey directly from verified Bangladeshi farmer cooperatives before harvest day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/batches"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                <span>Browse Harvests</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-11 items-center rounded-lg border border-input bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Sell Your Harvest
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Open Harvest Batches
          </h2>
          <Link
            href="/batches"
            className="text-sm font-semibold text-primary underline hover:opacity-80"
          >
            View all batches
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="aspect-[16/10] animate-pulse bg-muted" />
                <div className="space-y-2.5 p-5">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="h-10 w-full animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && batches.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No open harvest batches right now.
          </div>
        )}

        {!loading && batches.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, idx) => (
              <BatchCard key={batch._id} batch={batch} index={idx} />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            How KrishiHaat Works
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="rounded-2xl border border-border bg-background p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {crops.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Crops in Season
            </h2>
            <Link
              href="/batches"
              className="text-sm font-semibold text-primary underline hover:opacity-80"
            >
              Explore by category
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {crops.map((crop) => (
              <Link
                key={crop._id}
                href={`/batches?category=${encodeURIComponent(crop.category)}`}
                className="group overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/40"
              >
                <div className="aspect-square overflow-hidden bg-muted">
                  {crop.image && (
                    <img
                      src={crop.image}
                      alt={crop.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {crop.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {crop.season}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
