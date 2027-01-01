import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_QUANTITY = 20;

type IncomingItem = {
  productId?: unknown;
  finishColor?: unknown;
  quantity?: unknown;
};

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `FRM-${y}${m}${d}-${suffix}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid order payload." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const customerName = String(payload.customerName ?? "").trim();
  const customerEmail = String(payload.customerEmail ?? "").trim().toLowerCase();
  const customerPhone = String(payload.customerPhone ?? "").trim();
  const deliveryCity = String(payload.deliveryCity ?? "").trim();
  const deliveryAddress = String(payload.deliveryAddress ?? "").trim();
  const notes = String(payload.notes ?? "").trim().slice(0, 1000);
  const rawItems = Array.isArray(payload.items) ? (payload.items as IncomingItem[]) : [];

  if (customerName.length < 2 || customerName.length > 120) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 },
    );
  }
  if (!EMAIL_PATTERN.test(customerEmail) || customerEmail.length > 254) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (customerPhone.length < 7 || customerPhone.length > 40) {
    return NextResponse.json(
      { error: "Please enter a valid phone number." },
      { status: 400 },
    );
  }
  if (deliveryCity.length < 2 || deliveryCity.length > 80) {
    return NextResponse.json(
      { error: "Please enter your delivery city." },
      { status: 400 },
    );
  }
  if (deliveryAddress.length < 5 || deliveryAddress.length > 240) {
    return NextResponse.json(
      { error: "Please enter your street address or landmark." },
      { status: 400 },
    );
  }
  if (rawItems.length === 0 || rawItems.length > 50) {
    return NextResponse.json(
      { error: "Your bag is empty." },
      { status: 400 },
    );
  }

  const requestedItems = rawItems
    .map((item) => ({
      productId: typeof item.productId === "string" ? item.productId.trim() : "",
      finishColor:
        typeof item.finishColor === "string"
          ? item.finishColor.trim().slice(0, 80)
          : "Default",
      quantity:
        typeof item.quantity === "number" && Number.isFinite(item.quantity)
          ? Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(item.quantity)))
          : 0,
    }))
    .filter((item) => item.productId && item.quantity > 0);

  if (requestedItems.length === 0) {
    return NextResponse.json(
      { error: "No valid items were included in this order." },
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
      { error: "Order service is not configured yet." },
      { status: 503 },
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Always re-fetch products server-side so prices cannot be tampered with.
  const productIds = Array.from(new Set(requestedItems.map((i) => i.productId)));
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, slug, sku, name, price_etb, availability, is_published")
    .in("id", productIds)
    .eq("is_published", true);

  if (productsError) {
    console.error("[orders] Product lookup error:", productsError.code, productsError.message);
    return NextResponse.json(
      { error: "Could not verify catalog items right now." },
      { status: 500 },
    );
  }

  const productMap = new Map((products ?? []).map((p) => [String(p.id), p]));
  const orderItemsToInsert: Array<{
    product_id: string;
    product_name: string;
    product_slug: string;
    sku: string;
    finish_color: string;
    unit_price_etb: number;
    quantity: number;
    line_total_etb: number;
  }> = [];

  for (const item of requestedItems) {
    const product = productMap.get(item.productId);
    if (!product) {
      return NextResponse.json(
        { error: "One or more items in your bag are no longer available." },
        { status: 400 },
      );
    }
    if (product.availability === "Sold Out") {
      return NextResponse.json(
        { error: `${String(product.name)} is currently sold out.` },
        { status: 400 },
      );
    }
    const unitPrice = Number(product.price_etb);
    orderItemsToInsert.push({
      product_id: String(product.id),
      product_name: String(product.name),
      product_slug: String(product.slug),
      sku: String(product.sku),
      finish_color: item.finishColor || "Standard",
      unit_price_etb: unitPrice,
      quantity: item.quantity,
      line_total_etb: unitPrice * item.quantity,
    });
  }

  const subtotalEtb = orderItemsToInsert.reduce(
    (sum, item) => sum + item.line_total_etb,
    0,
  );
  const itemCount = orderItemsToInsert.reduce((sum, item) => sum + item.quantity, 0);
  const orderId = crypto.randomUUID();
  const orderNumber = generateOrderNumber();

  const { error: orderError } = await supabase.from("orders").insert({
    id: orderId,
    order_number: orderNumber,
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    delivery_city: deliveryCity,
    delivery_address: deliveryAddress,
    notes,
    status: "Pending",
    subtotal_etb: subtotalEtb,
    item_count: itemCount,
  });

  if (orderError) {
    if (orderError.code === "PGRST205" || orderError.code === "42P01") {
      return NextResponse.json(
        {
          error:
            "Order storage is not set up yet. Run the orders migration in Supabase SQL Editor and try again.",
        },
        { status: 503 },
      );
    }
    console.error("[orders] Insert error:", orderError.code, orderError.message);
    return NextResponse.json(
      { error: "Could not submit your order right now. Please try again." },
      { status: 500 },
    );
  }

  const { error: itemsError } = await supabase.from("order_items").insert(
    orderItemsToInsert.map((item) => ({
      ...item,
      order_id: orderId,
    })),
  );

  if (itemsError) {
    console.error("[orders] Items insert error:", itemsError.code, itemsError.message);
    if (isRealServiceKey) {
      await supabase.from("orders").delete().eq("id", orderId);
    }
    return NextResponse.json(
      { error: "Could not save your order items. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    orderNumber,
    subtotalEtb,
    itemCount,
  });
}
