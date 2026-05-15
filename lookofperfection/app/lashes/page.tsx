import Link from "next/link";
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

export default function LashesPage() {
  const lashServices = [
    {
      name: "Classic Full Set",
      description: "Natural everyday lashes with a soft, clean finish.",
      price: "Book",
    },
    {
      name: "Hybrid Full Set",
      description: "A soft glam mix of classic and volume lashes.",
      price: "Book",
    },
    {
      name: "Volume Full Set",
      description: "Full, bold lashes for a more dramatic beauty look.",
      price: "Book",
    },
    {
      name: "Freestyle Fridays",
      description: "Creative lash sets with custom styling and special pricing.",
      price: "$85",
    },
    {
      name: "$65 Wednesdays",
      description: "Midweek lash special for a fresh beauty reset.",
      price: "$65",
    },
    {
      name: "Lash Fill",
      description: "Refresh your current set and keep your lashes full.",
      price: "Book",
    },
  ];

  const prepItems = [
    "Arrive on time",
    "Come with clean lashes",
    "No eye makeup",
    "No extra guests",
    "Cancel if sick",
    "Balance due at appointment",
  ];

  const gallery = [
    {
      src: "/images/lashes/DoubleLashPhoto.jpeg",
      title: "Full Glam",
      label: "Lash Set",
    },
    {
      src: "/images/lashes/lashphoto.jpeg",
      title: "Volume Detail",
      label: "Close-Up",
    },
    {
      src: "/images/lashes/Lashphoto1.jpeg",
      title: "Bold Look",
      label: "Volume",
    },
    {
      src: "/images/lashes/Lashphoto2.jpeg",
      title: "Soft Drama",
      label: "Lash Detail",
    },
  ];

  return (
    <main
      className={`${montserrat.className} min-h-screen overflow-hidden bg-[#030202] pb-24 text-white`}
    >
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#FFD700]/20 bg-[#030202]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-8 md:py-4">
          <Link href="/" className="min-w-0">
            <p
              className={`${playfair.className} truncate text-lg font-black tracking-wide text-[#FFF1B8] md:text-2xl`}
            >
              Look Of Perfection
            </p>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.28em] text-[#FFD700] md:text-[10px]">
              Lash Menu
            </p>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-full border border-[#FFD700]/30 px-4 py-2.5 text-[11px] font-black uppercase tracking-[0.12em] text-[#FFF1B8] transition hover:bg-[#FFD700] hover:text-black"
            >
              Home
            </Link>

            <a
              href="#book"
              className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-4 py-2.5 text-[11px] font-black uppercase tracking-[0.12em] text-black shadow-[0_12px_30px_rgba(255,215,0,0.2)] transition hover:scale-[1.02]"
            >
              Book
            </a>
          </div>
        </div>
      </header>

      {/* MOBILE STICKY BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#FFD700]/25 bg-[#030202]/95 p-3 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/"
            className="rounded-full border border-[#FFD700]/45 bg-white/[0.04] px-4 py-3 text-center text-xs font-black uppercase tracking-[0.1em] text-[#FFF1B8]"
          >
            Home
          </Link>

          <a
            href="#book"
            className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-4 py-3 text-center text-xs font-black uppercase tracking-[0.1em] text-black"
          >
            Book Lashes
          </a>
        </div>
      </div>

      {/* HERO */}
      <section className="relative border-b border-[#FFD700]/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,215,0,0.23),_transparent_34%),radial-gradient(circle_at_20%_20%,_rgba(255,196,220,0.18),_transparent_30%),linear-gradient(180deg,_rgba(255,255,255,0.04),_transparent)]" />
        <div className="absolute left-[-7rem] top-24 h-64 w-64 rounded-full bg-[#FFD700]/10 blur-3xl" />
        <div className="absolute right-[-7rem] top-72 h-64 w-64 rounded-full bg-[#ffc4dc]/10 blur-3xl" />

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-8 md:grid-cols-[0.95fr_1.05fr] md:px-8 md:pb-20 md:pt-14">
          <div>
            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.38em] text-[#ffc4dc] md:text-xs">
              Lashes • Beauty • Confidence
            </p>

            <p
              className={`${script.className} mb-[-0.6rem] text-6xl leading-none text-[#FFD700] drop-shadow-[0_0_18px_rgba(255,215,0,0.24)] md:text-8xl`}
            >
              Book
            </p>

            <h1
              className={`${playfair.className} max-w-3xl text-5xl font-black leading-[0.9] tracking-tight md:text-7xl`}
            >
              Your lash
              <span className="block bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] bg-clip-text text-transparent">
                appointment.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/72 md:mt-7 md:text-lg md:leading-8">
              Choose your lash set, review appointment prep, and request your
              booking with Look Of Perfection.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-row md:mt-9">
              <a
                href="#book"
                className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.1em] text-black shadow-[0_22px_55px_rgba(255,215,0,0.24)] transition hover:scale-[1.02] md:px-8 md:py-4 md:text-sm"
              >
                Book Lashes
              </a>

              <a
                href="#gallery"
                className="rounded-full border border-[#ffc4dc]/45 bg-white/[0.03] px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.1em] text-[#ffc4dc] transition hover:bg-[#ffc4dc] hover:text-black md:px-8 md:py-4 md:text-sm"
              >
                View Lashes
              </a>
            </div>
          </div>

          <div className="rounded-[2rem] border border-[#FFD700]/25 bg-white/[0.06] p-4 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-xl md:rounded-[2.5rem]">
            <div className="relative min-h-[360px] overflow-hidden rounded-[1.5rem] border border-[#FFD700]/20 md:min-h-[520px] md:rounded-[2rem]">
              <img
                src="/images/lashes/DoubleLashPhoto.jpeg"
                alt="Lash extensions close-up"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/15 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p
                  className={`${script.className} text-6xl leading-none text-[#FFF1B8] drop-shadow-[0_0_18px_rgba(255,243,208,0.35)]`}
                >
                  Lash Menu
                </p>
                <p className="mt-2 text-xs font-black uppercase tracking-[0.25em] text-[#FFD700]">
                  Classic • Hybrid • Volume • Fills
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LASH MENU */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
        <div className="text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.45em] text-[#ffc4dc] md:text-xs">
            Choose Your Look
          </p>

          <p className={`${script.className} mt-3 text-7xl text-[#FFD700]`}>
            Lash
          </p>

          <h2
            className={`${playfair.className} mt-[-0.8rem] text-4xl font-black md:text-6xl`}
          >
            Service Menu
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 md:text-base">
            Select the style that fits your look. Pricing and booking links can
            be updated once she finalizes the booking flow.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {lashServices.map((service) => (
            <div
              key={service.name}
              className="rounded-[2rem] border border-[#FFD700]/20 bg-white/[0.05] p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3
                    className={`${playfair.className} text-2xl font-black text-[#FFF1B8]`}
                  >
                    {service.name}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-white/62">
                    {service.description}
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-[#FFD700]/15 px-3 py-1 text-xs font-black text-[#FFF1B8]">
                  {service.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PREP */}
      <section className="border-y border-[#FFD700]/15 bg-white/[0.025] px-4 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className={`${script.className} text-7xl text-[#ffc4dc]`}>
              Prepare
            </p>

            <h2
              className={`${playfair.className} mt-[-0.8rem] text-4xl font-black md:text-6xl`}
            >
              Before Your Appointment
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 md:text-base">
              Please follow these appointment reminders so your service can run
              smoothly.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {prepItems.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/10 bg-black/35 px-4 py-4 text-center text-xs font-black uppercase tracking-[0.12em] text-white/80 md:text-sm"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
        <div className="mb-8 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.45em] text-[#FFD700] md:text-xs">
            Portfolio
          </p>

          <p className={`${script.className} mt-3 text-7xl text-[#ffc4dc]`}>
            Lash
          </p>

          <h2
            className={`${playfair.className} mt-[-0.8rem] text-4xl font-black md:text-6xl`}
          >
            Work
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {gallery.map((photo) => (
            <div
              key={photo.src}
              className="group overflow-hidden rounded-[1.7rem] border border-[#FFD700]/20 bg-white/[0.05]"
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#FFD700]">
                    {photo.label}
                  </p>

                  <h3
                    className={`${playfair.className} mt-1 text-2xl font-black text-[#FFF1B8]`}
                  >
                    {photo.title}
                  </h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BOOKING */}
      <section
        id="book"
        className="mx-auto max-w-5xl px-4 py-12 text-center md:px-8 md:py-16"
      >
        <div className="rounded-[2rem] border border-[#FFD700]/30 bg-white/[0.07] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.5)] backdrop-blur-xl md:rounded-[2.5rem] md:p-12">
          <p className="text-[10px] font-black uppercase tracking-[0.45em] text-[#FFD700] md:text-xs">
            Book Now
          </p>

          <p className={`${script.className} mt-3 text-7xl text-[#ffc4dc]`}>
            Ready
          </p>

          <h2
            className={`${playfair.className} mx-auto mt-[-0.8rem] max-w-3xl text-4xl font-black md:text-7xl`}
          >
            To book your lashes?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/65 md:text-lg md:leading-8">
            Tap below to request a lash appointment.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <a
              href="mailto:Lookofperfection@gmail.com?subject=Lash%20Appointment%20Request"
              className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-xs font-black uppercase tracking-[0.12em] text-black shadow-[0_18px_45px_rgba(255,215,0,0.2)] transition hover:scale-[1.02] md:text-sm"
            >
              Request Lash Appointment
            </a>

            <Link
              href="/"
              className="rounded-full border border-[#ffc4dc]/50 bg-black/25 px-6 py-4 text-xs font-black uppercase tracking-[0.12em] text-[#ffc4dc] transition hover:bg-[#ffc4dc] hover:text-black md:text-sm"
            >
              Back Home
            </Link>
          </div>

          <div className="mt-7 rounded-2xl border border-white/10 bg-black/25 p-4 text-left text-xs leading-6 text-white/60 md:text-sm">
            <p>
              <span className="font-black text-[#FFD700]">Email:</span>{" "}
              Lookofperfection@gmail.com
            </p>
            <p className="mt-2">
              <span className="font-black text-[#FFD700]">Location:</span>{" "}
              3322 South Memorial Parkway Frontage Rd, Suite 623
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
          Lashes • Beauty • Booking
        </p>

        <p className="mt-4 text-xs text-white/35">
          © 2026 Look Of Perfection. All rights reserved.
        </p>
      </footer>
    </main>
  );
}