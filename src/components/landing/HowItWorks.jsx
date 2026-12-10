import { HOW_IT_WORKS_STEPS } from '../../constants/landingConfig';

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-24"
    >
      <div className="text-center max-w-2xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-orange-subtle text-primary font-label-sm text-label-sm font-semibold mb-3">
          Engineered for Speed
        </div>
        <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-bold tracking-tight">
          Your Ride, Simplified.
        </h2>
        <p className="font-body-md text-body-md text-text-muted mt-3">
          From transparent search to seamless return, GONGO removes paperwork friction at every
          milestone.
        </p>
      </div>

      {/* 4-step horizontal interconnected layout */}
      <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {HOW_IT_WORKS_STEPS.map((stepItem) => (
          <div
            key={stepItem.step}
            className="group relative flex flex-col p-6 rounded-2xl bg-surface-pure shadow-sm hover:shadow-md transition-all duration-300 border border-border-subtle hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-6">
              <span className="font-stat-display text-stat-display text-primary-container font-extrabold">
                {stepItem.step}
              </span>
              <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface group-hover:bg-primary-container group-hover:text-on-primary transition-colors">
                <span className="material-symbols-outlined text-[22px]">
                  {stepItem.icon}
                </span>
              </div>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-2">
              {stepItem.title}
            </h3>
            <p className="font-body-sm text-body-sm text-text-muted leading-relaxed">
              {stepItem.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HowItWorks;
