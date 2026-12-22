const STEPS = [
  {
    step: "01",
    title: "Select a service",
    description:
      "Compare clear BDT pricing, estimated duration, and covered Dhaka areas before booking.",
  },
  {
    step: "02",
    title: "Pick an open slot",
    description:
      "Choose an available date and time directly from the provider's verified weekly schedule.",
  },
  {
    step: "03",
    title: "Complete online payment",
    description:
      "Pay securely through verified checkout. Your booking price snapshot is locked immediately.",
  },
  {
    step: "04",
    title: "Provider confirms & completes",
    description:
      "The assigned provider approves your request, completes the job, and you can leave a verified review.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-surface border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal">
            Booking Process
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-navy">
            How Dorkar works
          </h2>
          <p className="mt-2 text-sm sm:text-base text-charcoal">
            A structured booking workflow designed to prevent scheduling
            conflicts and surprise charges.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-warm-white border border-mist rounded-md p-5"
            >
              <span className="font-mono text-xs font-semibold text-gold bg-navy px-2 py-1 rounded-sm">
                STEP {item.step}
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-charcoal leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

