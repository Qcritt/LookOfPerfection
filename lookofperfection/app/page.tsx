export default function Home() {
  const lashServices = [
    "Classic Full Set",
    "Hybrid Full Set",
    "Volume Full Set",
    "Freestyle Fridays ($85)",
    "$65 Wednesdays",
    "Lash Fill",
  ];

  const photographyServices = [
    "Mini Session",
    "Full Shoot",
    "Event Photography",
    "Graduation / Birthday Shoots",
  ];

  return (
    <main className="min-h-screen bg-black text-white">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.18),_transparent_45%)]" />

        <div className="relative mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
          <div className="grid items-center gap-12 md:grid-cols-2">
            {/* Left side */}
            <div>
              <p className="mb-4 text-sm uppercase tracking-[0.35em] text-[#D4AF37]">
                Huntsville, Alabama
              </p>

              <h1 className="mb-4 text-5xl font-bold leading-tight md:text-7xl bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5D76E] bg-clip-text text-transparent">
                Look Of Perfection
              </h1>

              <p className="mb-6 max-w-xl text-lg text-white/75 md:text-xl">
                Lash Tech & Photographer creating luxury beauty experiences with
                bold style, clean results, and a polished brand feel.
              </p>

              <div className="mb-8 flex flex-col gap-4 sm:flex-row">
                <a
                  href="#booking"
                  className="rounded-xl bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5D76E] px-6 py-3 text-center font-semibold text-black transition hover:opacity-90"
                >
                  Book Lashes
                </a>

                <a
                  href="#booking"
                  className="rounded-xl border border-[#D4AF37] px-6 py-3 text-center font-semibold text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
                >
                  Book Photography
                </a>
              </div>

              <div className="flex flex-wrap gap-6 text-sm text-white/65">
                <span>7+ Years Experience</span>
                <span>Certified Lash Tech & Instructor</span>
                <span>Photography Available</span>
              </div>
            </div>

            {/* Right side */}
            <div className="flex justify-center">
              <div className="w-full max-w-md rounded-[2rem] border border-[#D4AF37]/30 bg-white/5 p-6 shadow-[0_0_50px_rgba(212,175,55,0.08)] backdrop-blur">
                <div className="mb-6 flex flex-col items-center text-center">
                  {/* 
                    Put your logo file inside public folder and name it:
                    public/logo.png

                    Then uncomment the img tag below and delete the placeholder div.
                  */}

                  {/*
                  <img
                    src="/logo.png"
                    alt="Look Of Perfection logo"
                    className="mb-4 h-40 w-40 rounded-full object-cover"
                  />
                  */}

                  <div className="mb-4 flex h-40 w-40 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black text-center text-sm text-[#D4AF37]">
                    Add Logo
                  </div>

                  <h2 className="text-2xl font-semibold text-[#D4AF37]">
                    Luxury Beauty Brand
                  </h2>
                  <p className="text-white/70">
                    Photography • Lash • Booking
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-[#D4AF37]/20 bg-black/60 p-4">
                    <p className="text-sm text-white/60">Wednesday Special</p>
                    <p className="mt-2 text-2xl font-bold text-[#D4AF37]">
                      $65
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#D4AF37]/20 bg-black/60 p-4">
                    <p className="text-sm text-white/60">Freestyle Fridays</p>
                    <p className="mt-2 text-2xl font-bold text-[#D4AF37]">
                      $85
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-[#D4AF37]/20 bg-[#D4AF37]/10 p-4 text-sm text-white/80">
                  Luxury lash services and photography booking all in one clean
                  place.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section
        id="services"
        className="mx-auto max-w-7xl px-6 py-20 md:px-10"
      >
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[#D4AF37]">
            Services
          </p>
          <h2 className="text-4xl font-semibold md:text-5xl">
            Booking-Focused Beauty Site
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-white/70">
            A polished space for clients to view services, see the vibe, and
            book quickly.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Lash services */}
          <div className="rounded-[2rem] border border-[#D4AF37]/25 bg-white/5 p-8">
            <h3 className="mb-2 text-3xl font-semibold text-[#D4AF37]">
              Lash Services
            </h3>
            <p className="mb-6 text-white/65">
              Luxury lash appointments with a feminine and bold brand feel.
            </p>

            <div className="space-y-4">
              {lashServices.map((service) => (
                <div
                  key={service}
                  className="rounded-2xl border border-[#D4AF37]/15 bg-black/50 px-4 py-4"
                >
                  <span className="font-medium">{service}</span>
                </div>
              ))}
            </div>

            <a
              href="#booking"
              className="mt-6 inline-block rounded-xl bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5D76E] px-6 py-3 font-semibold text-black transition hover:opacity-90"
            >
              Book Lashes
            </a>
          </div>

          {/* Photography services */}
          <div className="rounded-[2rem] border border-[#D4AF37]/25 bg-white/5 p-8">
            <h3 className="mb-2 text-3xl font-semibold text-[#D4AF37]">
              Photography
            </h3>
            <p className="mb-6 text-white/65">
              Portraits, mini sessions, and creative shoots with a luxury
              visual style.
            </p>

            <div className="space-y-4">
              {photographyServices.map((service) => (
                <div
                  key={service}
                  className="rounded-2xl border border-[#D4AF37]/15 bg-black/50 px-4 py-4"
                >
                  <span className="font-medium">{service}</span>
                </div>
              ))}
            </div>

            <a
              href="#booking"
              className="mt-6 inline-block rounded-xl border border-[#D4AF37] px-6 py-3 font-semibold text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
            >
              Book Photography
            </a>
          </div>
        </div>
      </section>

      {/* GALLERY PLACEHOLDERS */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[#D4AF37]">
            Gallery
          </p>
          <h2 className="text-4xl font-semibold md:text-5xl">
            Featured Work
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="flex h-48 items-center justify-center rounded-[1.5rem] border border-[#D4AF37]/20 bg-white/5 text-sm text-white/40 md:h-72"
            >
              Photo {item}
            </div>
          ))}
        </div>
      </section>

      {/* BOOKING */}
      <section
        id="booking"
        className="mx-auto max-w-4xl px-6 py-20 text-center md:px-10"
      >
        <div className="rounded-[2rem] border border-[#D4AF37]/25 bg-white/5 p-10">
          <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[#D4AF37]">
            Book Now
          </p>

          <h2 className="text-4xl font-semibold md:text-5xl">
            Secure Your Appointment
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-white/70">
            Ready to book lashes or schedule a photography session? Add her
            real booking links here next.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <a
              href="#"
              className="rounded-xl bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5D76E] px-6 py-3 font-semibold text-black transition hover:opacity-90"
            >
              Book Lash Appointment
            </a>

            <a
              href="#"
              className="rounded-xl border border-[#D4AF37] px-6 py-3 font-semibold text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
            >
              Book Photography Session
            </a>
          </div>
        </div>
      </section>

      {/* POLICIES */}
      <section className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-[#D4AF37]">Policies</h2>

        <ul className="mt-6 space-y-2 text-white/65">
          <li>Deposit required to book</li>
          <li>Late fee applies after 10 minutes</li>
          <li>No-shows may be charged</li>
        </ul>
      </section>

      {/* FOOTER */}
      <footer className="py-10 text-center text-sm text-white/40">
        © 2026 Look Of Perfection
      </footer>
    </main>
  );
}