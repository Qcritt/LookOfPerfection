import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      serviceName,
      serviceId,
      selectedDate,
      selectedTime,
      clientName,
      clientEmail,
      clientPhone,
      payOption,
      amountPaid,
      tip,
    } = body;

    if (!serviceName || !serviceId || !selectedDate || !selectedTime || !clientName || !clientEmail) {
      return NextResponse.json(
        { error: "Missing required booking fields." },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: clientEmail,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name:
                payOption === "full"
                  ? `${serviceName} - Full Payment`
                  : `${serviceName} - Deposit`,
              description: `${selectedDate} at ${selectedTime}`,
            },
            unit_amount: Math.round(Number(amountPaid) * 100),
          },
          quantity: 1,
        },
        ...(Number(tip || 0) > 0
          ? [
              {
                price_data: {
                  currency: "usd",
                  product_data: {
                    name: "Tip",
                  },
                  unit_amount: Math.round(Number(tip) * 100),
                },
                quantity: 1,
              },
            ]
          : []),
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/book`,
      metadata: {
        service_id: serviceId,
        service_name: serviceName,
        date: selectedDate,
        time: selectedTime,
        client_name: clientName,
        client_email: clientEmail,
        client_phone: clientPhone || "",
        pay_option: payOption || "deposit",
        amount_paid: String(amountPaid),
        tip: String(tip || 0),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe session error:", error);
    return NextResponse.json(
      { error: "Unable to create checkout session." },
      { status: 500 }
    );
  }
}