import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const rawEmail =
    typeof body === "object" && body !== null && "email" in body
      ? String((body as { email?: unknown }).email ?? "")
      : "";
  const email = rawEmail.trim().toLowerCase();

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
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
      { error: "Newsletter service is not configured yet." },
      { status: 503 },
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert({ email, source: "footer" });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        message: "You're already subscribed to ZED Furniture updates.",
      });
    }

    if (error.code === "PGRST205" || error.code === "42P01") {
      return NextResponse.json(
        {
          error:
            "Newsletter storage is not set up yet. Run the newsletter migration in Supabase SQL Editor and try again.",
        },
        { status: 503 },
      );
    }

    console.error("[newsletter] Supabase insert error:", error.code, error.message);
    return NextResponse.json(
      { error: "Could not save your subscription. Please try again later." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Thank you for subscribing to ZED Furniture updates.",
  });
}
