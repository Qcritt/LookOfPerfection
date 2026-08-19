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

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    const [
      { data: appointments, error: appointmentError },
      { data: availability, error: availabilityError },
    ] = await Promise.all([
      supabaseAdmin
        .from("appointments")
        .select(
          `
          id,
          client_name,
          client_email,
          client_phone,
          service_id,
          service_name,
          date,
          time,
          status,
          payment_status,
          pay_option,
          amount_paid,
          tip,
          stripe_session_id
        `
        )
        .order("date", { ascending: true })
        .order("time", { ascending: true }),

      supabaseAdmin
        .from("availability")
        .select("id,day,start_time,end_time"),
    ]);

    if (appointmentError) {
      console.error(
        "Admin appointment load error:",
        appointmentError
      );

      return NextResponse.json(
        { error: "Unable to load appointments." },
        { status: 500 }
      );
    }

    if (availabilityError) {
      console.error(
        "Admin availability load error:",
        availabilityError
      );

      return NextResponse.json(
        { error: "Unable to load availability." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      appointments: appointments ?? [],
      availability: availability ?? [],
    });
  } catch (error) {
    console.error("Admin booking GET error:", error);

    return NextResponse.json(
      { error: "Unable to load admin booking data." },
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

    const appointmentId = String(
      body.appointmentId || ""
    );

    const status = String(body.status || "");

    const allowedStatuses = [
      "pending",
      "booked",
      "confirmed",
      "completed",
      "cancelled",
    ];

    if (!appointmentId) {
      return NextResponse.json(
        { error: "Appointment ID is required." },
        { status: 400 }
      );
    }

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid appointment status." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("appointments")
      .update({
        status,
      })
      .eq("id", appointmentId)
      .select()
      .single();

    if (error) {
      console.error(
        "Appointment update error:",
        error
      );

      return NextResponse.json(
        { error: "Unable to update appointment." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      appointment: data,
    });
  } catch (error) {
    console.error("Admin PATCH error:", error);

    return NextResponse.json(
      { error: "Unable to update appointment." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const availability = Array.isArray(
      body.availability
    )
      ? body.availability
      : [];

    const validDays = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    const cleanedAvailability = availability
      .filter((item: { enabled: boolean; day: string; start_time: string; end_time: string }) => {
        return (
          item.enabled &&
          validDays.includes(item.day) &&
          /^\d{2}:\d{2}$/.test(item.start_time) &&
          /^\d{2}:\d{2}$/.test(item.end_time) &&
          item.start_time < item.end_time
        );
      })
      .map((item: { enabled: boolean; day: string; start_time: string; end_time: string }) => ({
        day: item.day,
        start_time: item.start_time,
        end_time: item.end_time,
      }));

    const { error: deleteError } =
      await supabaseAdmin
        .from("availability")
        .delete()
        .not("id", "is", null);

    if (deleteError) {
      console.error(
        "Availability clear error:",
        deleteError
      );

      return NextResponse.json(
        { error: "Unable to update availability." },
        { status: 500 }
      );
    }

    if (cleanedAvailability.length > 0) {
      const { error: insertError } =
        await supabaseAdmin
          .from("availability")
          .insert(cleanedAvailability);

      if (insertError) {
        console.error(
          "Availability insert error:",
          insertError
        );

        return NextResponse.json(
          { error: "Unable to save availability." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "Admin availability PUT error:",
      error
    );

    return NextResponse.json(
      { error: "Unable to save availability." },
      { status: 500 }
    );
  }
}

