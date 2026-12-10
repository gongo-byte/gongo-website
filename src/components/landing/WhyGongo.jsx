import { WHY_GONGO_FEATURES } from '../../constants/landingConfig';

export function WhyGongo() {
  return (
    <section id="why-gongo" className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-24">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold mb-3">
          Built on Absolute Trust
        </div>
        <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-bold tracking-tight">
          Why Ride With GONGO?
        </h2>
        <p className="font-body-md text-body-md text-text-muted mt-3">
          We eliminate the ambiguity of traditional street rentals with standardized quality and
          institutional security.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {WHY_GONGO_FEATURES.map((feature) => (
          <div
            key={feature.id}
            className="p-6 rounded-2xl bg-surface-pure shadow-sm hover:shadow-md transition-all duration-300 border border-border-subtle hover:-translate-y-1"
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${
                feature.highlightOrange
                  ? 'bg-brand-orange-subtle text-primary-container'
                  : 'bg-surface-container text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[26px]">
                {feature.icon}
              </span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-2">
              {feature.title}
            </h3>
            <p className="font-body-sm text-body-sm text-text-muted leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WhyGongo;
