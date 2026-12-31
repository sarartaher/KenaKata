"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MapPin, Sprout } from "lucide-react";
import { formatBDT, formatDate } from "@/lib/api";

export default function BatchCard({ batch, index = 0 }) {
  const isSoldOut = (batch.availableKg ?? 0) <= 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.25) }}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        {batch.image ? (
          <img
            src={batch.image}
            alt={batch.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Sprout className="h-10 w-10 text-muted-foreground/40" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-primary backdrop-blur-sm">
          {batch.cropName}
        </span>
        {isSoldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-white">
            Sold Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground">
            {batch.title}
          </h3>
          <p className="text-xs font-medium text-muted-foreground">
            {batch.farmName}
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              {batch.district}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              {formatDate(batch.harvestDate)}
            </span>
          </div>
        </div>

        <div className="space-y-3 border-t border-border pt-3.5">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold tabular-nums text-foreground">
              {formatBDT(batch.pricePerKg)}
              <span className="text-xs font-normal text-muted-foreground">/kg</span>
            </span>
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              {isSoldOut ? "0 kg left" : `${batch.availableKg} kg left`}
            </span>
          </div>

          <Link
            href={`/batches/${batch._id}`}
            className={`inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-medium transition ${
              isSoldOut
                ? "border border-border bg-muted text-muted-foreground hover:bg-muted/80"
                : "bg-primary text-primary-foreground hover:opacity-90"
            }`}
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
