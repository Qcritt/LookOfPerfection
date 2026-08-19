import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const adminPassword = process.env.ADMIN_UPLOAD_PASSWORD!;

const allowedCategories = [
  "lash",
  "photography",
  "training",
];

function isAuthorized(request: Request) {
  const password = request.headers.get("x-admin-password");

  return Boolean(
    adminPassword &&
      password &&
      password === adminPassword
  );
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    const { data, error } = await supabaseAdmin
      .from("services")
      .select(
        `
        id,
        name,
        price,
        duration,
        category,
        deposit_required,
        deposit_amount,
        is_active
        `
      )
      .order("category", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      console.error("Service load error:", error);

      return NextResponse.json(
        { error: "Unable to load services." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      services: data ?? [],
    });
  } catch (error) {
    console.error("Admin services GET error:", error);

    return NextResponse.json(
      { error: "Unable to load services." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const id = String(body.id || "");
    const name = String(body.name || "").trim();
    const category = String(body.category || "").trim();

    const price = Number(body.price);
    const duration = Number(body.duration);

    const depositRequired =
      body.deposit_required === true;

    const isActive =
      body.is_active !== false;

    const depositAmount = depositRequired
      ? Number(body.deposit_amount)
      : null;

    if (!id) {
      return NextResponse.json(
        { error: "Service ID is required." },
        { status: 400 }
      );
    }

    if (!name) {
      return NextResponse.json(
        { error: "Service name is required." },
        { status: 400 }
      );
    }

    if (!allowedCategories.includes(category)) {
      return NextResponse.json(
        { error: "Invalid service category." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Service price must be greater than $0.",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Service duration must be greater than 0 minutes.",
        },
        { status: 400 }
      );
    }

    if (depositRequired) {
      if (
        !Number.isFinite(depositAmount) ||
        Number(depositAmount) <= 0
      ) {
        return NextResponse.json(
          {
            error:
              "Enter a valid deposit amount.",
          },
          { status: 400 }
        );
      }

      if (Number(depositAmount) > price) {
        return NextResponse.json(
          {
            error:
              "Deposit cannot be greater than the service price.",
          },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabaseAdmin
      .from("services")
      .update({
        name,
        category,
        price,
        duration,
        deposit_required: depositRequired,
        deposit_amount: depositRequired
          ? depositAmount
          : null,
        is_active: isActive,
      })
      .eq("id", id)
      .select(
        `
        id,
        name,
        price,
        duration,
        category,
        deposit_required,
        deposit_amount,
        is_active
        `
      )
      .single();

    if (error) {
      console.error("Service update error:", error);

      return NextResponse.json(
        { error: "Unable to update service." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      service: data,
    });
  } catch (error) {
    console.error("Admin service PATCH error:", error);

    return NextResponse.json(
      { error: "Unable to update service." },
      { status: 500 }
    );
  }
}