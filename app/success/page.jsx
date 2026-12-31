import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getStripe } from "@/lib/stripe";

export default async function SuccessPage({ searchParams }) {
  const params = await searchParams;
  const sessionId = params?.session_id;

  let session = null;

  if (sessionId && process.env.STRIPE_SECRET_KEY) {
    try {
      const stripe = getStripe();
      session = await stripe.checkout.sessions.retrieve(sessionId);
    } catch (error) {
      console.error("Error retrieving Stripe session:", error);
    }
  }

  const amountPaid =
    session && typeof session.amount_total === "number"
      ? (session.amount_total / 100).toFixed(2)
      : null;

  return (
    <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-20 sm:px-6">
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-foreground" />
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
          Payment complete
        </h1>

        {session ? (
          <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
            {session.customer_details?.email && (
              <p>Confirmation sent to {session.customer_details.email}</p>
            )}
            {amountPaid && (
              <p className="font-medium tabular-nums text-foreground">
                Total paid: ${amountPaid}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Thank you for your order.
          </p>
        )}

        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/products"
            className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
