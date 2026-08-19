import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const adminPassword = process.env.ADMIN_UPLOAD_PASSWORD!;

function isAuthorized(request: Request) {
  const password = request.headers.get("x-admin-password");

  return Boolean(
    adminPassword &&
      password &&
      password === adminPassword
  );
}

function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Invalid admin password." },
      { status: 401 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("blocked_dates")
    .select("id,blocked_date,reason,created_at")
    .order("blocked_date", { ascending: true });

  if (error) {
    console.error("Blocked date load error:", error);

    return NextResponse.json(
      { error: "Unable to load blocked dates." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    blockedDates: data ?? [],
  });
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const blockedDate = String(body.blockedDate || "");
    const reason = String(body.reason || "").trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(blockedDate)) {
      return NextResponse.json(
        { error: "Choose a valid date." },
        { status: 400 }
      );
    }

    if (blockedDate < getToday()) {
      return NextResponse.json(
        { error: "You cannot block a past date." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("blocked_dates")
      .insert({
        blocked_date: blockedDate,
        reason: reason || null,
      })
      .select("id,blocked_date,reason,created_at")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "That date is already blocked." },
          { status: 409 }
        );
      }

      console.error("Blocked date insert error:", error);

      return NextResponse.json(
        { error: "Unable to block this date." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      blockedDate: data,
    });
  } catch (error) {
    console.error("Blocked date POST error:", error);

    return NextResponse.json(
      { error: "Unable to block this date." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const id = String(body.id || "");

    if (!id) {
      return NextResponse.json(
        { error: "Blocked date ID is required." },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from("blocked_dates")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Blocked date delete error:", error);

      return NextResponse.json(
        { error: "Unable to remove blocked date." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Blocked date DELETE error:", error);

    return NextResponse.json(
      { error: "Unable to remove blocked date." },
      { status: 500 }
    );
  }
}
