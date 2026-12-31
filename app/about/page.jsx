import Link from "next/link";
import { ShieldCheck, Sprout, Truck, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        About KrishiHaat
      </h1>
      <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-muted-foreground">
        In Bangladesh, seasonal produce like Rajshahi mangoes, Dinajpur lychees, aromatic Chinigura rice, and Sundarbans honey often passes through multiple middlemen before reaching city homes. KrishiHaat connects verified farmer cooperatives directly with buyers through transparent harvest pre-orders.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <h2 className="mt-3 text-lg font-semibold text-foreground">Verified Cooperatives</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Every farmer group (Operator) is reviewed and verified by KrishiHaat admins before posting a harvest batch.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <Sprout className="h-6 w-6 text-primary" />
          <h2 className="mt-3 text-lg font-semibold text-foreground">Traceable Origin</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Each batch lists the exact district, cooperative name, expected harvest date, and remaining capacity in kg.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <Users className="h-6 w-6 text-primary" />
          <h2 className="mt-3 text-lg font-semibold text-foreground">Fair Farmer Income</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Pre-orders give farmers confirmed demand and fair payment ahead of harvest without middleman markups.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <Truck className="h-6 w-6 text-primary" />
          <h2 className="mt-3 text-lg font-semibold text-foreground">End-to-End Tracking</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Follow your order from Confirmed to Dispatched to Delivered, with automatic refund protection if a harvest fails.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/batches"
          className="inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
        >
          Browse Harvest Batches
        </Link>
        <Link
          href="/register"
          className="inline-flex h-10 items-center rounded-lg border border-input bg-card px-5 text-sm font-medium text-foreground"
        >
          Join as Buyer or Farmer Group
        </Link>
      </div>
    </main>
  );
}
