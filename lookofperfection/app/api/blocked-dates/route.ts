import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("blocked_dates")
    .select("blocked_date")
    .order("blocked_date", { ascending: true });

  if (error) {
    console.error("Public blocked date load error:", error);

    return NextResponse.json(
      { error: "Unable to load unavailable dates." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    blockedDates:
      data?.map((item) => item.blocked_date) ?? [],
  });
}