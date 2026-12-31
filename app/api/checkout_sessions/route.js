import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getStripe } from "@/lib/stripe";
import { API_URL } from "@/lib/api";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const stripe = getStripe();
    const headersList = await headers();
    const origin = headersList.get("origin") || "http://localhost:3000";
    const contentType = request.headers.get("content-type") || "";

    let productId = "";
    let quantity = 1;
    let isJson = false;

    if (contentType.includes("application/json")) {
      isJson = true;
      const body = await request.json();
      productId = body?.productId || "";
      quantity = Math.max(1, Number(body?.quantity) || 1);
    } else {
      const formData = await request.formData();
      productId = String(formData.get("productId") || "");
      quantity = Math.max(1, Number(formData.get("quantity")) || 1);
    }

    let lineItems = [];
    let cancelUrl = `${origin}/products?canceled=true`;

    if (productId) {
      // Fetch real product price from backend so price cannot be tampered on client
      const productRes = await fetch(`${API_URL}/products/${productId}`, {
        cache: "no-store",
      });

      if (!productRes.ok) {
        return NextResponse.json(
          { error: "Product not found." },
          { status: 404 }
        );
      }

      const product = await productRes.json();
      const unitAmount = Math.round(Number(product.price) * 100);

      if (!Number.isFinite(unitAmount) || unitAmount <= 0) {
        return NextResponse.json(
          { error: "Invalid product price." },
          { status: 400 }
        );
      }

      const productData = {
        name: product.name || "Product",
      };

      if (product.description) {
        productData.description = product.description;
      }

      if (product.image && /^https?:\/\//.test(product.image)) {
        productData.images = [product.image];
      }

      lineItems = [
        {
          price_data: {
            currency: "usd",
            product_data: productData,
            unit_amount: unitAmount,
          },
          quantity,
        },
      ];

      cancelUrl = `${origin}/products/${productId}?canceled=true`;
    } else if (process.env.STRIPE_PRICE_ID) {
      lineItems = [
        {
          price: process.env.STRIPE_PRICE_ID,
          quantity,
        },
      ];
    } else {
      return NextResponse.json(
        { error: "Missing productId or STRIPE_PRICE_ID." },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      ui_mode: "hosted_page",
      line_items: lineItems,
      mode: "payment",
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
    });

    if (isJson) {
      return NextResponse.json({ url: session.url });
    }

    return NextResponse.redirect(session.url, 303);
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: error.message || "Could not start checkout." },
      { status: error.statusCode || 500 }
    );
  }
}
