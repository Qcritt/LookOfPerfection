import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

// Create Stripe server instance using your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Create Supabase admin client using service role key
// This lets the webhook write to your database securely on the server
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  // Read raw body text exactly as Stripe sends it
  const body = await req.text();

  // Get Stripe signature from request headers
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature." },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    // Verify the webhook really came from Stripe
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error("Webhook signature verification failed:", error);

    return NextResponse.json(
      { error: "Invalid Stripe webhook signature." },
      { status: 400 }
    );
  }

  // Handle successful checkout completion
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    // Pull booking data back out of Stripe metadata
    const metadata = session.metadata || {};

    const appointmentPayload = {
      client_name: metadata.client_name || "",
      client_email: metadata.client_email || "",
      client_phone: metadata.client_phone || "",
      service_id: metadata.service_id || null,
      service_name: metadata.service_name || "",
      date: metadata.date || "",
      time: metadata.time || "",
      status: "booked",
      payment_status: session.payment_status || "paid",
      stripe_session_id: session.id,
      pay_option: metadata.pay_option || "deposit",
      amount_paid: Number(metadata.amount_paid || 0),
      tip: Number(metadata.tip || 0),
    };

    // Optional safety check so same Stripe session does not insert twice
    const { data: existingAppointment, error: existingError } = await supabase
      .from("appointments")
      .select("id")
      .eq("stripe_session_id", session.id)
      .maybeSingle();

    if (existingError) {
      console.error("Error checking existing appointment:", existingError);

      return NextResponse.json(
        { error: "Database check failed." },
        { status: 500 }
      );
    }

    // Only insert if this Stripe session has not already been saved
    if (!existingAppointment) {
      const { error: insertError } = await supabase
        .from("appointments")
        .insert([appointmentPayload]);

      if (insertError) {
        console.error("Error inserting appointment:", insertError);

        return NextResponse.json(
          { error: "Failed to save appointment." },
          { status: 500 }
        );
      }
    }
  }

  // Return success to Stripe
  return NextResponse.json({ received: true });
}