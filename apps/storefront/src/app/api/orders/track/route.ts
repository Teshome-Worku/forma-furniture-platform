import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid lookup payload." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const orderNumber = String(payload.orderNumber ?? "").trim().toUpperCase();
  const email = String(payload.email ?? "").trim().toLowerCase();

  if (!orderNumber || orderNumber.length < 5 || orderNumber.length > 40) {
    return NextResponse.json(
      { error: "Please enter a valid order number (for example, FRM-20270101-57EF)." },
      { status: 400 },
    );
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return NextResponse.json(
      { error: "Please enter the email address used when placing the order." },
      { status: 400 },
    );
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const rawServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  const isRealServiceKey =
    rawServiceKey.length > 0 &&
    !rawServiceKey.includes("YOUR_") &&
    !rawServiceKey.includes("REPLACE");
  const supabaseKey = isRealServiceKey
    ? rawServiceKey
    : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { error: "Order tracking service is not configured yet." },
      { status: 503 },
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // If service role key is configured, query directly (no RPC migration required).
  if (isRealServiceKey) {
    const { data: order, error } = await supabase
      .from("orders")
      .select(
        "order_number, status, delivery_city, subtotal_etb, item_count, created_at, updated_at, order_items(product_name, product_slug, sku, finish_color, unit_price_etb, quantity, line_total_etb)",
      )
      .eq("order_number", orderNumber)
      .eq("customer_email", email)
      .maybeSingle();

    if (error) {
      if (error.code === "PGRST205" || error.code === "42P01") {
        return NextResponse.json(
          { error: "Order tracking is not set up yet. Please run the orders migration." },
          { status: 503 },
        );
      }
      console.error("[track-order] Lookup error:", error.code, error.message);
      return NextResponse.json(
        { error: "Could not look up your order right now." },
        { status: 500 },
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: "No order matched that order number and email address." },
        { status: 404 },
      );
    }

    const items = Array.isArray(order.order_items)
      ? order.order_items.map((item: Record<string, unknown>) => ({
          productName: String(item.product_name),
          productSlug: String(item.product_slug),
          sku: String(item.sku),
          finishColor: String(item.finish_color),
          unitPriceEtb: Number(item.unit_price_etb),
          quantity: Number(item.quantity),
          lineTotalEtb: Number(item.line_total_etb),
        }))
      : [];

    return NextResponse.json({
      ok: true,
      order: {
        orderNumber: String(order.order_number),
        status: String(order.status),
        deliveryCity: String(order.delivery_city),
        subtotalEtb: Number(order.subtotal_etb),
        itemCount: Number(order.item_count),
        createdAt: String(order.created_at),
        updatedAt: String(order.updated_at),
        items,
      },
    });
  }

  // Anon key fallback: call the SECURITY DEFINER RPC function
  const { data, error } = await supabase.rpc("lookup_order", {
    p_order_number: orderNumber,
    p_email: email,
  });

  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") {
      return NextResponse.json(
        {
          error:
            "Order tracking lookup is not enabled yet. Run `supabase/migrations/20270102085000_add_order_tracking_rpc.sql` in Supabase SQL Editor and try again.",
        },
        { status: 503 },
      );
    }
    console.error("[track-order] RPC error:", error.code, error.message);
    return NextResponse.json(
      { error: "Could not look up your order right now." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "No order matched that order number and email address." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true, order: data });
}
