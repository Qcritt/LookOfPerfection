import Link from "next/link";

export default function BookingSuccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#030202] px-4 text-white">
      <div className="w-full max-w-2xl rounded-[2.5rem] border border-[#FFD700]/25 bg-white/[0.06] p-8 text-center shadow-[0_30px_100px_rgba(0,0,0,0.6)] md:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFD700] text-3xl font-black text-black">
          ✓
        </div>

        <p className="mt-7 text-xs font-black uppercase tracking-[0.4em] text-[#ffc4dc]">
          Payment Received
        </p>

        <h1 className="font-serif mt-3 text-4xl font-black text-[#FFF1B8] md:text-6xl">
          You're booked.
        </h1>

        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/65 md:text-base">
          Thank you for booking with Look Of Perfection. Your payment was
          received and your appointment is being finalized.
        </p>

        <div className="mt-7 rounded-2xl border border-[#FFD700]/15 bg-black/30 p-5 text-sm leading-7 text-white/60">
          <p>
            Please arrive on time and follow the appointment preparation
            instructions for your selected service.
          </p>

          <p className="mt-3">
            Questions? Email{" "}
            <span className="font-semibold text-[#FFD700]">
              Lookofperfection@gmail.com
            </span>
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href="/"
            className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-sm font-black uppercase tracking-[0.1em] text-black"
          >
            Back Home
          </Link>

          <Link
            href="/lashes"
            className="rounded-full border border-[#ffc4dc]/40 px-6 py-4 text-sm font-black uppercase tracking-[0.1em] text-[#ffc4dc]"
          >
            Lash Menu
          </Link>
        </div>
      </div>
    </main>
  );
}