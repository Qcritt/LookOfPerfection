import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY!
);

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  const body = await req.text();

  const signature =
    (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      {
        error: "Missing Stripe signature.",
      },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error(
      "Stripe webhook signature error:",
      error
    );

    return NextResponse.json(
      {
        error: "Invalid Stripe webhook signature.",
      },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session =
      event.data.object as Stripe.Checkout.Session;

    if (session.payment_status !== "paid") {
      return NextResponse.json({
        received: true,
      });
    }

    const metadata = session.metadata ?? {};

    const { data: existingAppointment, error: findError } =
      await supabaseAdmin
        .from("appointments")
        .select("id")
        .eq("stripe_session_id", session.id)
        .maybeSingle();

    if (findError) {
      console.error(
        "Could not locate pending appointment:",
        findError
      );

      return NextResponse.json(
        {
          error: "Database lookup failed.",
        },
        { status: 500 }
      );
    }

    if (existingAppointment) {
      const { error: updateError } =
        await supabaseAdmin
          .from("appointments")
          .update({
            status: "confirmed",
            payment_status:
              session.payment_status,
            amount_paid: Number(
              metadata.amount_paid || 0
            ),
            tip: Number(metadata.tip || 0),
          })
          .eq("id", existingAppointment.id);

      if (updateError) {
        console.error(
          "Appointment confirmation error:",
          updateError
        );

        return NextResponse.json(
          {
            error:
              "Failed to confirm appointment.",
          },
          { status: 500 }
        );
      }
    } else {
      const { error: insertError } =
        await supabaseAdmin
          .from("appointments")
          .insert([
            {
              client_name:
                metadata.client_name || "",
              client_email:
                metadata.client_email || "",
              client_phone:
                metadata.client_phone || "",
              service_id:
                metadata.service_id || null,
              service_name:
                metadata.service_name || "",
              date: metadata.date || "",
              time: metadata.time || "",
              status: "confirmed",
              payment_status:
                session.payment_status,
              stripe_session_id: session.id,
              pay_option:
                metadata.pay_option || "deposit",
              amount_paid: Number(
                metadata.amount_paid || 0
              ),
              tip: Number(metadata.tip || 0),
            },
          ]);

      if (insertError) {
        console.error(
          "Appointment insert error:",
          insertError
        );

        return NextResponse.json(
          {
            error:
              "Failed to save appointment.",
          },
          { status: 500 }
        );
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    const session =
      event.data.object as Stripe.Checkout.Session;

    const { error } = await supabaseAdmin
      .from("appointments")
      .update({
        status: "cancelled",
        payment_status: "unpaid",
      })
      .eq("stripe_session_id", session.id)
      .eq("status", "pending");

    if (error) {
      console.error(
        "Could not release expired appointment:",
        error
      );
    }
  }

  return NextResponse.json({
    received: true,
  });
}