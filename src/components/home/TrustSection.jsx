const PILLARS = [
  {
    title: "Locked Price Snapshot",
    description:
      "Your booking preserves the exact service price from the moment you book, even if catalog rates change later.",
  },
  {
    title: "Double-Booking Prevention",
    description:
      "Every appointment slot is validated against provider working hours and active reservations on the server.",
  },
  {
    title: "Verified Payment Records",
    description:
      "Online payments are confirmed via signed webhook verification—never by browser redirects alone.",
  },
  {
    title: "Completed-Job Reviews",
    description:
      "Only customers with completed bookings can submit ratings, keeping provider feedback authentic.",
  },
];

export function TrustSection() {
  return (
    <section id="trust" className="bg-navy text-warm-white border-b border-navy">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold">
            Trust &amp; Safety
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-warm-white">
            Built for accountability at your doorstep
          </h2>
          <p className="mt-2 text-sm sm:text-base text-mist/85">
            Every booking on Dorkar is backed by transparent pricing, slot
            protection, and verifiable payment tracking.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="bg-white/5 border border-white/10 rounded-md p-5"
            >
              <h3 className="text-base font-semibold text-warm-white">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm text-mist/80 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

