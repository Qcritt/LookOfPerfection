import { Great_Vibes, Montserrat, Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default function Home() {
  const policies = [
    {
      title: "Deposits",
      text: "Deposit required to secure your appointment.",
    },
    {
      title: "Cancellations",
      text: "Cancel or reschedule ahead of time.",
    },
    {
      title: "Late Arrivals",
      text: "Late fee may apply after the grace period.",
    },
    {
      title: "No-Shows",
      text: "No-shows may be charged.",
    },
    {
      title: "Payments",
      text: "Balance is due at appointment.",
    },
    {
      title: "Clean Lashes",
      text: "Come with clean lashes and no eye makeup.",
    },
  ];

  return (
    <main
      className={`${montserrat.className} min-h-screen overflow-hidden bg-[#030202] pb-24 text-white`}
    >
      {/* STICKY TOP HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#FFD700]/20 bg-[#030202]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-8 md:py-4">
          <a href="#" className="min-w-0">
            <p
              className={`${playfair.className} truncate text-lg font-black tracking-wide text-[#FFF1B8] md:text-2xl`}
            >
              Look Of Perfection
            </p>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.28em] text-[#FFD700] md:text-[10px]">
              Huntsville, AL
            </p>
          </a>

          <a
            href="#choose"
            className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-4 py-2.5 text-[11px] font-black uppercase tracking-[0.12em] text-black shadow-[0_12px_30px_rgba(255,215,0,0.2)] transition hover:scale-[1.02] md:px-5 md:py-3 md:text-xs"
          >
            Book
          </a>
        </div>
      </header>

      {/* MOBILE STICKY BOOKING BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#FFD700]/25 bg-[#030202]/95 p-3 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-2 gap-3">
          <a
            href="/lashes"
            className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-4 py-3 text-center text-xs font-black uppercase tracking-[0.1em] text-black"
          >
            Lash Menu
          </a>

          <a
            href="/photography"
            className="rounded-full border border-[#ffc4dc]/45 bg-white/[0.04] px-4 py-3 text-center text-xs font-black uppercase tracking-[0.1em] text-[#ffc4dc]"
          >
            Photo Menu
          </a>
        </div>
      </div>

      {/* HERO + MEET ARTIST */}
      <section className="relative border-b border-[#FFD700]/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,215,0,0.23),_transparent_34%),radial-gradient(circle_at_20%_20%,_rgba(255,196,220,0.18),_transparent_30%),linear-gradient(180deg,_rgba(255,255,255,0.04),_transparent)]" />
        <div className="absolute left-[-7rem] top-24 h-64 w-64 rounded-full bg-[#FFD700]/10 blur-3xl" />
        <div className="absolute right-[-7rem] top-72 h-64 w-64 rounded-full bg-[#ffc4dc]/10 blur-3xl" />

        <div className="relative z-10 mx-auto grid max-w-5xl items-center gap-9 px-4 pb-12 pt-8 md:grid-cols-[1fr_0.9fr] md:px-8 md:pb-20 md:pt-14">
          <div>
            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.38em] text-[#ffc4dc] md:text-xs">
              Lashes • Photography • Beauty
            </p>

            <p
              className={`${script.className} mb-[-0.6rem] text-6xl leading-none text-[#FFD700] drop-shadow-[0_0_18px_rgba(255,215,0,0.24)] md:text-8xl`}
            >
              Luxury
            </p>

            <h1
              className={`${playfair.className} max-w-3xl text-5xl font-black leading-[0.9] tracking-tight md:text-7xl`}
            >
              Pretty looks.
              <span className="block bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] bg-clip-text text-transparent">
                Perfect moments.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/72 md:mt-7 md:text-lg md:leading-8">
              Look Of Perfection is a luxury lash and photography brand in
              Huntsville, Alabama for women who want to feel confident,
              polished, and camera-ready.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-row md:mt-9">
              <a
                href="/lashes"
                className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.1em] text-black shadow-[0_22px_55px_rgba(255,215,0,0.24)] transition hover:scale-[1.02] md:px-8 md:py-4 md:text-sm"
              >
                Book Lashes
              </a>

              <a
                href="/photography"
                className="rounded-full border border-[#ffc4dc]/45 bg-white/[0.03] px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.1em] text-[#ffc4dc] transition hover:bg-[#ffc4dc] hover:text-black md:px-8 md:py-4 md:text-sm"
              >
                Book Photo
              </a>
            </div>

            <div className="mt-8 rounded-[2rem] border border-[#ffc4dc]/20 bg-white/[0.045] p-5 md:mt-10 md:p-6">
              <p
                className={`${script.className} text-6xl leading-none text-[#ffc4dc] md:text-7xl`}
              >
                Hey ladies,
              </p>

              <h2
                className={`${playfair.className} mt-[-0.4rem] text-3xl font-black leading-tight text-[#FFF1B8] md:text-5xl`}
              >
                welcome to your beauty experience.
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/65 md:text-base">
                Whether you are booking a lash set, birthday shoot, graduation
                photos, or content session, every service is designed to help
                you feel beautiful, confident, and put together.
              </p>
            </div>
          </div>

          {/* SIMPLIFIED BRAND / LOGO CARD */}
          <div className="relative">
            <div className="relative rounded-[2rem] border border-[#FFD700]/25 bg-white/[0.06] p-4 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-xl md:rounded-[2.5rem] md:p-5">
              <div className="rounded-[1.5rem] border border-white/10 bg-[#0c0809] p-5 md:rounded-[2rem] md:p-6">
                <div className="overflow-hidden rounded-[1.5rem] border border-[#FFD700]/20 bg-[radial-gradient(circle_at_top,_rgba(255,196,220,0.16),_transparent_34%),linear-gradient(145deg,_#231016,_#050303_55%,_#1d1608)] p-6 text-center md:rounded-[2rem] md:p-8">
                  <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#FFD700] md:text-xs">
                    Welcome To
                  </p>

                  <h2
                    className={`${playfair.className} mt-3 text-4xl font-black leading-none text-[#FFF1B8] md:text-5xl`}
                  >
                    Look Of
                    <br />
                    Perfection
                  </h2>

                  <div className="mx-auto my-8 flex h-48 w-48 items-center justify-center overflow-hidden rounded-full border border-[#ffc4dc]/35 bg-black/40 shadow-[0_0_50px_rgba(255,196,220,0.18)] md:h-56 md:w-56">
                    {/* 
                      Put her logo/image inside the public folder.
                      Example: public/logo.png

                      Then replace the placeholder below with:
                      
                      <img
                        src="/logo.png"
                        alt="Look Of Perfection logo"
                        className="h-full w-full object-cover"
                      />
                    */}

                    <div className="text-center">
                      <p
                        className={`${script.className} text-6xl leading-none text-[#ffc4dc]`}
                      >
                        Add
                      </p>
                      <p className="mt-1 text-[10px] font-black uppercase tracking-[0.25em] text-[#FFD700]">
                        Logo / Photo
                      </p>
                    </div>
                  </div>

                  <p
                    className={`${script.className} text-5xl leading-none text-[#FFF1B8] drop-shadow-[0_0_18px_rgba(255,243,208,0.35)] md:text-6xl`}
                  >
                    Book Your Glow
                  </p>

                  <p className="mx-auto mt-4 max-w-xs text-xs leading-6 text-white/60 md:text-sm">
                    Luxury lashes and photography in Huntsville, Alabama.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POLICIES */}
      <section id="policies" className="mx-auto max-w-5xl px-4 py-10 md:px-8 md:py-16">
        <div className="text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#ffc4dc] md:text-xs">
            Please Read
          </p>

          <p className={`${script.className} mt-2 text-6xl leading-none text-[#FFD700] md:text-7xl`}>
            Booking
          </p>

          <h2
            className={`${playfair.className} mt-[-0.6rem] text-4xl font-black md:text-6xl`}
          >
            Policies
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-white/60 md:text-base">
            Please review before choosing a service.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-3 md:gap-4">
          {policies.map((policy, index) => (
            <div
              key={policy.title}
              className="rounded-[1.4rem] border border-[#FFD700]/20 bg-white/[0.05] p-4 text-center md:rounded-[2rem] md:p-5"
            >
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] text-xs font-black text-black md:h-11 md:w-11 md:text-sm">
                {index + 1}
              </div>

              <h3
                className={`${playfair.className} mt-3 text-base font-black text-[#FFD700] md:text-xl`}
              >
                {policy.title}
              </h3>

              <p className="mt-2 text-[10px] leading-5 text-white/62 md:text-sm md:leading-6">
                {policy.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT ARE YOU HERE FOR */}
      <section
        id="choose"
        className="border-y border-[#FFD700]/15 bg-white/[0.025] px-4 py-12 md:px-8 md:py-16"
      >
        <div className="mx-auto max-w-5xl text-center">
          <p className={`${script.className} text-7xl text-[#ffc4dc]`}>
            Start Here
          </p>

          <h2
            className={`${playfair.className} mt-[-0.8rem] text-4xl font-black md:text-6xl`}
          >
            What are you here for?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 md:text-base">
            Choose the service you want, then view the menu and booking options.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <a
              href="/lashes"
              className="group rounded-[2rem] border border-[#FFD700]/25 bg-[radial-gradient(circle_at_top,_rgba(255,215,0,0.14),_transparent_45%),rgba(255,255,255,0.05)] p-7 text-left shadow-[0_20px_70px_rgba(0,0,0,0.25)] transition hover:border-[#FFD700]/55 hover:bg-[#FFD700]/10 md:p-8"
            >
              <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#FFD700]">
                Lash Booking
              </p>

              <h3
                className={`${playfair.className} mt-3 text-3xl font-black text-[#FFF1B8] md:text-5xl`}
              >
                Lash Menu
              </h3>

              <p className="mt-4 text-sm leading-7 text-white/60">
                View lash sets, fills, specials, appointment details, and book
                your lash appointment.
              </p>

              <p className="mt-6 text-xs font-black uppercase tracking-[0.18em] text-[#FFD700]">
                View Lash Menu →
              </p>
            </a>

            <a
              href="/photography"
              className="group rounded-[2rem] border border-[#ffc4dc]/25 bg-[radial-gradient(circle_at_top,_rgba(255,196,220,0.14),_transparent_45%),rgba(255,255,255,0.05)] p-7 text-left shadow-[0_20px_70px_rgba(0,0,0,0.25)] transition hover:border-[#ffc4dc]/55 hover:bg-[#ffc4dc]/10 md:p-8"
            >
              <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#ffc4dc]">
                Photo Booking
              </p>

              <h3
                className={`${playfair.className} mt-3 text-3xl font-black text-[#FFF1B8] md:text-5xl`}
              >
                Photography
              </h3>

              <p className="mt-4 text-sm leading-7 text-white/60">
                View birthday, graduation, portrait, and creative session
                options.
              </p>

              <p className="mt-6 text-xs font-black uppercase tracking-[0.18em] text-[#ffc4dc]">
                View Photo Menu →
              </p>
            </a>
          </div>
        </div>
      </section>

      {/* CONTACT / SOCIAL */}
      <section className="mx-auto max-w-5xl px-4 py-12 md:px-8 md:py-16">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-[2rem] border border-[#FFD700]/25 bg-white/[0.05] p-6 md:p-8">
            <p className={`${script.className} text-7xl text-[#FFF1B8]`}>
              Contact
            </p>

            <div className="mt-6 space-y-3 text-sm text-white/72 md:text-base">
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                Instagram:{" "}
                <span className="text-[#ffc4dc]">@lookofperfection</span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                Email:{" "}
                <span className="text-[#ffc4dc]">lookofperfection@example.com</span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                Phone: <span className="text-[#ffc4dc]">(256) 822-4725</span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                Location:{" "}
                <span className="text-[#ffc4dc]">3322 South Memorial Parkway Frontage Rd, Suite 623</span>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-[#ffc4dc]/25 bg-[linear-gradient(135deg,_rgba(255,196,220,0.12),_rgba(255,215,0,0.08),_rgba(255,255,255,0.03))] p-6 text-center md:p-8">
            <p className={`${script.className} text-7xl text-[#FFF1B8]`}>
              Tag Us
            </p>

            <h2
              className={`${playfair.className} mt-[-0.7rem] text-3xl font-black uppercase tracking-tight md:text-5xl`}
            >
              In Your Selfies
            </h2>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-white/62">
              After your appointment, tag Look Of Perfection so your lashes,
              portraits, and glam moments can be featured.
            </p>

            <p className="mt-6 text-xl font-black text-[#ffc4dc]">
              @lookofperfection
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-10 text-center">
        <p className={`${script.className} text-5xl text-[#FFF1B8]`}>
          Look Of Perfection
        </p>

        <p className="mt-2 text-xs font-black uppercase tracking-[0.25em] text-[#FFD700]">
          Lashes • Photography • Booking
        </p>

        <p className="mt-4 text-xs text-white/35">
          © 2026 Look Of Perfection. All rights reserved.
        </p>
      </footer>
    </main>
  );
}