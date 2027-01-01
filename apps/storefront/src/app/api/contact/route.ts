import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TOPICS = new Set([
  "General Inquiry",
  "Custom Order",
  "Showroom Visit",
  "Trade & Interior Design",
  "Delivery & Support",
]);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid inquiry payload." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const name = String(payload.name ?? "").trim();
  const email = String(payload.email ?? "").trim().toLowerCase();
  const phone = String(payload.phone ?? "").trim().slice(0, 40);
  const rawTopic = String(payload.topic ?? "General Inquiry").trim();
  const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : "General Inquiry";
  const message = String(payload.message ?? "").trim();

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 },
    );
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (message.length < 10 || message.length > 3000) {
    return NextResponse.json(
      { error: "Please enter a message of at least 10 characters." },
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
      { error: "Contact service is not configured yet." },
      { status: 503 },
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error } = await supabase.from("contact_inquiries").insert({
    name,
    email,
    phone,
    topic,
    message,
    status: "New",
  });

  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") {
      return NextResponse.json(
        {
          error:
            "Contact storage is not set up yet. Run the contact inquiries migration in Supabase SQL Editor and try again.",
        },
        { status: 503 },
      );
    }
    console.error("[contact] Supabase insert error:", error.code, error.message);
    return NextResponse.json(
      { error: "Could not send your message right now. Please try again later." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Thank you for reaching out. Our studio team will reply shortly.",
  });
}
