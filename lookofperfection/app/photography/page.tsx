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

export default function PhotographyPage() {
  const packages = [
    {
      title: "Graduation Sessions",
      description:
        "Perfect for seniors, college grads, cap-and-gown photos, and milestone announcements.",
      details: "Outdoor or studio-style graduation looks.",
    },
    {
      title: "Birthday / Creative Shoots",
      description:
        "Celebrate your birthday or special moment with a polished creative session.",
      details: "Styled portraits, outfit changes, and glam shots.",
    },
    {
      title: "Kids & Milestones",
      description:
        "Great for kindergarten, birthdays, themed sessions, and baby portraits.",
      details: "Fun, colorful, and personality-filled.",
    },
    {
      title: "Family / Lifestyle Sessions",
      description:
        "Capture family moments, couples, prom looks, and lifestyle portraits.",
      details: "Clean edits with a luxury visual feel.",
    },
  ];

  const gallery = [
    {
      src: "/images/photography/PromShootOrangeDressTopOfCar.jpeg",
      title: "Graduation Glam",
      label: "Grad Session",
    },
    {
      src: "/images/photography/PromShootCoupleHoldingHands.jpeg",
      title: "Prom Portraits",
      label: "Formal Session",
    },
    {
      src: "/images/photography/GraduationBlondeHair.jpeg",
      title: "Senior Session",
      label: "Graduation",
    },
    {
      src: "/images/photography/CollegeGraduationShoot2.jpeg",
      title: "College Grad",
      label: "Graduation",
    },
    {
      src: "/images/photography/CollegeGraduationShoot.jpeg",
      title: "Nurse Grad",
      label: "Graduation",
    },
    {
      src: "/images/photography/AngieFamilyPhoto.jpeg",
      title: "Family Portraits",
      label: "Family",
    },
    {
      src: "/images/photography/AngieFamilyPhoto1.jpeg",
      title: "Family Session",
      label: "Family",
    },
    {
      src: "/images/photography/DarreishaLaiPhoto.jpeg",
      title: "Studio Moments",
      label: "Studio",
    },
    {
      src: "/images/photography/BabyShoot.jpeg",
      title: "Baby Milestone",
      label: "Kids",
    },
    {
      src: "/images/photography/BabyShoot1.jpeg",
      title: "Sweet Baby Session",
      label: "Milestone",
    },
    {
      src: "/images/photography/BabyShoot2.jpeg",
      title: "Strawberry Session",
      label: "Kids",
    },
    {
      src: "/images/photography/ChildGraduationShoot.jpeg",
      title: "Kids Graduation",
      label: "Kids Grad",
    },
    {
      src: "/images/photography/ChildGraduationShoot1.jpeg",
      title: "Kindergarten Grad",
      label: "Kids Grad",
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
              Photography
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
            Book Photo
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
              Portraits • Milestones • Memories
            </p>

            <p
              className={`${script.className} mb-[-0.6rem] text-6xl leading-none text-[#FFD700] drop-shadow-[0_0_18px_rgba(255,215,0,0.24)] md:text-8xl`}
            >
              Capture
            </p>

            <h1
              className={`${playfair.className} max-w-3xl text-5xl font-black leading-[0.9] tracking-tight md:text-7xl`}
            >
              Moments that
              <span className="block bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] bg-clip-text text-transparent">
                feel perfect.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/72 md:mt-7 md:text-lg md:leading-8">
              Book a photography session for birthdays, graduation, kids,
              family portraits, prom, creative shoots, and special memories.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-row md:mt-9">
              <a
                href="#book"
                className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.1em] text-black shadow-[0_22px_55px_rgba(255,215,0,0.24)] transition hover:scale-[1.02] md:px-8 md:py-4 md:text-sm"
              >
                Book Session
              </a>

              <a
                href="#gallery"
                className="rounded-full border border-[#ffc4dc]/45 bg-white/[0.03] px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.1em] text-[#ffc4dc] transition hover:bg-[#ffc4dc] hover:text-black md:px-8 md:py-4 md:text-sm"
              >
                View Work
              </a>
            </div>
          </div>

          <div className="rounded-[2rem] border border-[#FFD700]/25 bg-white/[0.06] p-4 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-xl md:rounded-[2.5rem]">
            <div className="relative min-h-[420px] overflow-hidden rounded-[1.5rem] border border-[#FFD700]/20 md:min-h-[520px] md:rounded-[2rem]">
              <img
                src="/images/photography/PromShootOrangeDressTopOfCar.jpeg"
                alt="Graduation photography session"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p
                  className={`${script.className} text-6xl leading-none text-[#FFF1B8] drop-shadow-[0_0_18px_rgba(255,243,208,0.35)]`}
                >
                  Photography
                </p>
                <p className="mt-2 text-xs font-black uppercase tracking-[0.25em] text-[#FFD700]">
                  Graduation • Kids • Family • Events
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SESSION TYPES */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
        <div className="text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.45em] text-[#ffc4dc] md:text-xs">
            Choose Your Session
          </p>

          <p className={`${script.className} mt-3 text-7xl text-[#FFD700]`}>
            Photo
          </p>

          <h2
            className={`${playfair.className} mt-[-0.8rem] text-4xl font-black md:text-6xl`}
          >
            Session Options
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/62 md:text-base">
            Pick the type of session you need. More package details and pricing
            can be added when she is ready.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {packages.map((item) => (
            <div
              key={item.title}
              className="rounded-[2rem] border border-[#FFD700]/20 bg-white/[0.05] p-6"
            >
              <h3
                className={`${playfair.className} text-2xl font-black text-[#FFF1B8] md:text-3xl`}
              >
                {item.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-white/62">
                {item.description}
              </p>

              <p className="mt-4 rounded-2xl border border-[#ffc4dc]/20 bg-[#ffc4dc]/10 p-4 text-xs font-semibold leading-6 text-white/65">
                {item.details}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* GALLERY */}
      <section
        id="gallery"
        className="border-y border-[#FFD700]/15 bg-white/[0.025] px-4 py-12 md:px-8 md:py-16"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.45em] text-[#FFD700] md:text-xs">
              Portfolio
            </p>

            <p className={`${script.className} mt-3 text-7xl text-[#ffc4dc]`}>
              Featured
            </p>

            <h2
              className={`${playfair.className} mt-[-0.8rem] text-4xl font-black md:text-6xl`}
            >
              Photography Work
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            To book your session?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/65 md:text-lg md:leading-8">
            Tap below to start the photography booking process.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <a
              href="mailto:Lookofperfection@gmail.com?subject=Photography%20Booking%20Request"
              className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-xs font-black uppercase tracking-[0.12em] text-black shadow-[0_18px_45px_rgba(255,215,0,0.2)] transition hover:scale-[1.02] md:text-sm"
            >
              Request Session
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
          Photography • Milestones • Memories
        </p>

        <p className="mt-4 text-xs text-white/35">
          © 2026 Look Of Perfection. All rights reserved.
        </p>
      </footer>
    </main>
  );
}