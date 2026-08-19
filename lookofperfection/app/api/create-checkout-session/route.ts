import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function normalizeTime(time: string) {
  return time.slice(0, 5);
}

function timeToMinutes(time: string) {
  const [hour, minute] = normalizeTime(time)
    .split(":")
    .map(Number);

  return hour * 60 + minute;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      serviceId,
      selectedDate,
      selectedTime,
      clientName,
      clientEmail,
      clientPhone,
      payOption,
      tip,
    } = body;

    if (
      !serviceId ||
      !selectedDate ||
      !selectedTime ||
      !clientName ||
      !clientPhone
    ) {
      return NextResponse.json(
        {
          error:
            "Please complete all required booking information.",
        },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      return NextResponse.json(
        { error: "Invalid appointment date." },
        { status: 400 }
      );
    }

    if (!/^\d{2}:\d{2}$/.test(selectedTime)) {
      return NextResponse.json(
        { error: "Invalid appointment time." },
        { status: 400 }
      );
    }

    const { data: service, error: serviceError } =
      await supabaseAdmin
        .from("services")
        .select(
          "id,name,price,duration,category,deposit_required,deposit_amount,is_active"
        )
        .eq("id", serviceId)
        .maybeSingle();

    if (serviceError || !service) {
      console.error("Service lookup error:", serviceError);

      return NextResponse.json(
        { error: "That service could not be found." },
        { status: 404 }
      );
    }


    if (service.is_active === false) {
      return NextResponse.json(
        {
          error:
            "This service is not currently available for booking.",
        },
        { status: 409 }
      );
    }
    const appointmentDate = new Date(
      `${selectedDate}T12:00:00`
    );

    const dayName = dayNames[appointmentDate.getDay()];
    const {
      data: blockedDateRecord,
      error: blockedDateError,
    } = await supabaseAdmin
      .from("blocked_dates")
      .select("id")
      .eq("blocked_date", selectedDate)
      .maybeSingle();

    if (blockedDateError) {
      console.error(
        "Blocked date lookup error:",
        blockedDateError
      );

      return NextResponse.json(
        {
          error:
            "Unable to verify this appointment date.",
        },
        { status: 500 }
      );
    }

    if (blockedDateRecord) {
      return NextResponse.json(
        {
          error:
            "This date is unavailable. Please choose another appointment date.",
        },
        { status: 409 }
      );
    }

    const {
      data: availability,
      error: availabilityError,
    } = await supabaseAdmin
      .from("availability")
      .select("id,start_time,end_time")
      .eq("day", dayName);

    if (availabilityError) {
      console.error(
        "Availability lookup error:",
        availabilityError
      );

      return NextResponse.json(
        { error: "Unable to check availability." },
        { status: 500 }
      );
    }

    if (!availability || availability.length === 0) {
      return NextResponse.json(
        {
          error:
            "Appointments are not available on this date.",
        },
        { status: 409 }
      );
    }

    const selectedStart = timeToMinutes(selectedTime);
    const selectedEnd =
      selectedStart + Number(service.duration);

    const fitsAvailability = availability.some((window) => {
      const windowStart = timeToMinutes(window.start_time);
      const windowEnd = timeToMinutes(window.end_time);

      return (
        selectedStart >= windowStart &&
        selectedEnd <= windowEnd
      );
    });

    if (!fitsAvailability) {
      return NextResponse.json(
        {
          error:
            "That appointment time is outside of available booking hours.",
        },
        { status: 409 }
      );
    }

    const {
      data: existingAppointments,
      error: appointmentError,
    } = await supabaseAdmin
      .from("appointments")
      .select("id,time,status,service_id")
      .eq("date", selectedDate)
      .in("status", ["pending", "booked", "confirmed"]);

    if (appointmentError) {
      console.error(
        "Appointment lookup error:",
        appointmentError
      );

      return NextResponse.json(
        { error: "Unable to verify appointment time." },
        { status: 500 }
      );
    }

    const serviceIds = [
      ...new Set(
        (existingAppointments ?? [])
          .map((appointment) => appointment.service_id)
          .filter(Boolean)
      ),
    ];

    let serviceDurations = new Map<string, number>();

    if (serviceIds.length > 0) {
      const { data: bookedServices, error: durationsError } =
        await supabaseAdmin
          .from("services")
          .select("id,duration")
          .in("id", serviceIds);

      if (durationsError) {
        console.error(
          "Duration lookup error:",
          durationsError
        );

        return NextResponse.json(
          { error: "Unable to verify appointment length." },
          { status: 500 }
        );
      }

      serviceDurations = new Map(
        (bookedServices ?? []).map((item) => [
          item.id,
          Number(item.duration),
        ])
      );
    }

    const hasConflict = (existingAppointments ?? []).some(
      (appointment) => {
        const existingStart = timeToMinutes(appointment.time);

        const existingDuration = appointment.service_id
          ? serviceDurations.get(appointment.service_id) ?? 30
          : 30;

        const existingEnd =
          existingStart + existingDuration;

        return (
          selectedStart < existingEnd &&
          selectedEnd > existingStart
        );
      }
    );

    if (hasConflict) {
      return NextResponse.json(
        {
          error:
            "That appointment time was just taken. Please choose another available time.",
        },
        { status: 409 }
      );
    }

    const normalizedPayOption =
      payOption === "full" || !service.deposit_required
        ? "full"
        : "deposit";

    const amountPaid =
      normalizedPayOption === "full"
        ? Number(service.price)
        : Number(service.deposit_amount ?? 0);

    const parsedTip = Math.max(0, Number(tip || 0));

    if (!Number.isFinite(amountPaid) || amountPaid <= 0) {
      return NextResponse.json(
        {
          error:
            "This service does not have a valid payment amount.",
        },
        { status: 400 }
      );
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");

    if (!appUrl) {
      return NextResponse.json(
        { error: "Website URL is not configured." },
        { status: 500 }
      );
    }

    const lineItems = [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name:
                normalizedPayOption === "full"
                  ? `${service.name} - Full Payment`
                  : `${service.name} - Deposit`,
              description: `${selectedDate} at ${selectedTime}`,
            },
            unit_amount: Math.round(amountPaid * 100),
          },
          quantity: 1,
        },
      ];

    if (parsedTip > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: "Tip",
                    description: "Optional tip",
                  },
          unit_amount: Math.round(parsedTip * 100),
        },
        quantity: 1,
      });
    }

    const session =
      await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        ...(clientEmail ? { customer_email: clientEmail } : {}),
        line_items: lineItems,

        expires_at:
          Math.floor(Date.now() / 1000) + 31 * 60,

        success_url: `${appUrl}/booking-success?session_id={CHECKOUT_SESSION_ID}`,

        cancel_url: `${appUrl}/book?category=${encodeURIComponent(
          service.category
        )}`,

        metadata: {
          service_id: service.id,
          service_name: service.name,
          date: selectedDate,
          time: selectedTime,
          client_name: clientName,
          client_email: clientEmail || "",
          client_phone: clientPhone,
          pay_option: normalizedPayOption,
          amount_paid: String(amountPaid),
          tip: String(parsedTip),
        },
      });

    const { error: holdError } = await supabaseAdmin
      .from("appointments")
      .insert([
        {
          client_name: clientName,
          client_email: clientEmail || "",
          client_phone: clientPhone,
          service_id: service.id,
          service_name: service.name,
          date: selectedDate,
          time: selectedTime,
          status: "pending",
          payment_status: "unpaid",
          stripe_session_id: session.id,
          pay_option: normalizedPayOption,
          amount_paid: amountPaid,
          tip: parsedTip,
        },
      ]);

    if (holdError) {
      console.error(
        "Appointment hold error:",
        holdError
      );

      try {
        await stripe.checkout.sessions.expire(session.id);
      } catch (expireError) {
        console.error(
          "Could not expire Stripe session:",
          expireError
        );
      }

      return NextResponse.json(
        {
          error:
            "Unable to hold this appointment time. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      url: session.url,
    });
  } catch (error) {
    console.error(
      "Stripe checkout session error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to create checkout session.",
      },
      { status: 500 }
    );
  }
}




