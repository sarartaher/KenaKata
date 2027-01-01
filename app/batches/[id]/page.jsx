"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Loader2, MapPin, Sparkles, Sprout, Truck, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { API_URL, authFetch, formatBDT, formatDate } from "@/lib/api";
import { BD_DISTRICTS } from "@/lib/districts";

export default function BatchDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Pre-order form state
  const [showForm, setShowForm] = useState(false);
  const [quantityKg, setQuantityKg] = useState(1);
  const [buyerPhone, setBuyerPhone] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("Dhaka");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // AI Storage & Recipe Tips state
  const [aiTips, setAiTips] = useState("");
  const [loadingTips, setLoadingTips] = useState(false);
  const [tipsError, setTipsError] = useState("");

  useEffect(() => {
    async function loadBatch() {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/batches/${id}`);
        if (res.status === 404 || res.status === 400) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setBatch(data);
        setQuantityKg(data.minOrderKg || 1);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    if (id) loadBatch();
  }, [id]);

  useEffect(() => {
    if (user) {
      if (user.phone) setBuyerPhone(user.phone);
      if (user.district) setDeliveryDistrict(user.district);
      if (user.address) setDeliveryAddress(user.address);
    }
  }, [user]);

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !batch) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-foreground">Batch not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This harvest batch does not exist or was removed.
        </p>
        <Link
          href="/batches"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
        >
          Browse Harvests
        </Link>
      </main>
    );
  }

  const harvestPassed = new Date(batch.harvestDate) <= new Date();
  const isSoldOut = batch.availableKg <= 0;
  const isOpen = batch.status === "open";
  const canOrder = isOpen && !isSoldOut && !harvestPassed;

  let disabledReason = "";
  if (!isOpen) disabledReason = `This batch is ${batch.status}.`;
  else if (isSoldOut) disabledReason = "This batch is sold out.";
  else if (harvestPassed) disabledReason = "Pre-orders closed because harvest date has passed.";

  const qtyNum = Number(quantityKg) || 0;
  const liveTotal = qtyNum * batch.pricePerKg + batch.deliveryCharge;
  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);
  const progressPct = Math.min(100, Math.round((soldKg / Math.max(1, batch.totalKg)) * 100));

  async function handleLoadCropTips() {
    if (!user) {
      toast.error("Please log in to view AI storage & recipe tips.");
      router.push(`/login?redirect=/batches/${batch._id}`);
      return;
    }
    setLoadingTips(true);
    setTipsError("");
    try {
      const res = await authFetch("/api/ai/crop-tips", {
        method: "POST",
        body: JSON.stringify({ batchId: batch._id, cropName: batch.cropName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTipsError(data.message || "Could not load tips right now.");
        return;
      }
      setAiTips(data.tips || "");
    } catch {
      setTipsError("Network error while loading tips.");
    } finally {
      setLoadingTips(false);
    }
  }

  async function handlePreOrderSubmit(e) {
    e.preventDefault();

    if (!Number.isInteger(qtyNum) || qtyNum < batch.minOrderKg || qtyNum > batch.availableKg) {
      toast.error(`Quantity must be a whole number between ${batch.minOrderKg} and ${batch.availableKg} kg.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          batchId: batch._id,
          quantityKg: qtyNum,
          buyerPhone,
          deliveryDistrict,
          deliveryAddress,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.gatewayUrl) {
        toast.error(data.message || "Could not start payment.");
        return;
      }

      toast.success("Redirecting to SSLCommerz payment gateway...");
      window.location.href = data.gatewayUrl;
    } catch {
      toast.error("Network error while placing pre-order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href="/batches"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Harvest Batches
      </Link>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:items-start">
        <div className="space-y-6">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted">
            {batch.image ? (
              <img
                src={batch.image}
                alt={batch.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Sprout className="h-14 w-14 text-muted-foreground/40" />
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <UserCheck className="h-4 w-4 text-primary" />
              Farmer Cooperative
            </div>
            <p className="mt-2 text-base font-bold text-foreground">{batch.farmName}</p>
            <p className="text-sm text-muted-foreground">
              Operator: {batch.operatorName} &middot; {batch.district}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Sparkles className="h-4 w-4 text-primary" />
                AI Storage &amp; Recipe Tips
              </div>
              <button
                type="button"
                disabled={loadingTips}
                onClick={handleLoadCropTips}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent-soft px-3 text-xs font-semibold text-primary hover:opacity-90 disabled:opacity-50"
              >
                {loadingTips && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{loadingTips ? "Loading..." : aiTips ? "Refresh Tips" : "Get Tips"}</span>
              </button>
            </div>
            {tipsError && (
              <p role="alert" className="mt-3 text-xs text-destructive">
                {tipsError}
              </p>
            )}
            {aiTips ? (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {aiTips}
              </p>
            ) : (
              !tipsError && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Get AI-powered storage, ripening, and recipe ideas for {batch.cropName}.
                </p>
              )
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-primary">
              {batch.cropName} &middot; {batch.category}
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {batch.title}
            </h1>
            <p className="text-2xl font-bold tabular-nums text-primary">
              {formatBDT(batch.pricePerKg)}
              <span className="text-sm font-normal text-muted-foreground"> / kg</span>
            </p>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">
            {batch.description}
          </p>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-card p-4 text-sm">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span>{batch.district}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span>Harvest: {formatDate(batch.harvestDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Sprout className="h-4 w-4 text-primary" />
              <span>Min order: {batch.minOrderKg} kg</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-primary" />
              <span>Delivery: {formatBDT(batch.deliveryCharge)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium tabular-nums">
              <span className="text-foreground">
                {batch.availableKg} kg available of {batch.totalKg} kg
              </span>
              <span className="text-muted-foreground">{progressPct}% booked</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Pre-order action area */}
          <div className="border-t border-border pt-5">
            {!canOrder ? (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-muted text-sm font-medium text-muted-foreground"
                >
                  Pre-order Unavailable
                </button>
                <p className="text-xs text-destructive">{disabledReason}</p>
              </div>
            ) : !user ? (
              <button
                type="button"
                onClick={() => router.push(`/login?redirect=/batches/${batch._id}`)}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Pre-order Now (Login Required)
              </button>
            ) : user.role !== "user" ? (
              <div className="rounded-lg border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
                Only buyers can place orders.
              </div>
            ) : !showForm ? (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Pre-order Now
              </button>
            ) : (
              <form
                onSubmit={handlePreOrderSubmit}
                className="space-y-4 rounded-xl border border-border bg-card p-5"
              >
                <h2 className="text-base font-semibold text-foreground">
                  Pre-order Details
                </h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Buyer Name
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={user.name || ""}
                      className="h-10 w-full rounded-lg border border-border bg-muted px-3 text-sm text-muted-foreground"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Email
                    </label>
                    <input
                      type="email"
                      readOnly
                      value={user.email || ""}
                      className="h-10 w-full rounded-lg border border-border bg-muted px-3 text-sm text-muted-foreground"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="order-phone" className="mb-1 block text-xs font-medium text-foreground">
                      Phone Number
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="order-district" className="mb-1 block text-xs font-medium text-foreground">
                      Delivery District
                    </label>
                    <select
                      id="order-district"
                      required
                      value={deliveryDistrict}
                      onChange={(e) => setDeliveryDistrict(e.target.value)}
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    >
                      {BD_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="order-address" className="mb-1 block text-xs font-medium text-foreground">
                    Delivery Address
                  </label>
                  <input
                    id="order-address"
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House, Road, Area"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="order-qty" className="mb-1 block text-xs font-medium text-foreground">
                    Quantity (kg) — min {batch.minOrderKg} kg, max {batch.availableKg} kg
                  </label>
                  <input
                    id="order-qty"
                    type="number"
                    required
                    step={1}
                    min={batch.minOrderKg}
                    max={batch.availableKg}
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm tabular-nums"
                  />
                </div>

                <div className="rounded-lg bg-accent-soft p-3.5 text-sm tabular-nums">
                  <div className="flex justify-between text-muted-foreground">
                    <span>
                      {qtyNum} kg &times; {formatBDT(batch.pricePerKg)}
                    </span>
                    <span>{formatBDT(qtyNum * batch.pricePerKg)}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-muted-foreground">
                    <span>Delivery charge</span>
                    <span>{formatBDT(batch.deliveryCharge)}</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-border pt-2 font-bold text-foreground">
                    <span>Total</span>
                    <span>{formatBDT(liveTotal)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                  >
                    {submitting ? "Starting SSLCommerz..." : `Pay ${formatBDT(liveTotal)}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="inline-flex h-11 items-center rounded-lg border border-input px-4 text-sm text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
