import { Fragment } from 'react';
import { MARKETPLACE_PIPELINE } from '../../constants/landingConfig';

export function MarketplaceArchitecture() {
  return (
    <section className="w-full bg-surface-container-low py-20 lg:py-24" aria-label="GONGO Marketplace Architecture">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-primary">
            The Architecture
          </span>
          <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-bold tracking-tight mt-1">
            One Platform. Thousands of Rides.
          </h2>
          <p className="font-body-md text-body-md text-text-muted mt-3">
            GONGO is pure mobility infrastructure connecting verified regional operators with modern
            consumers.
          </p>
        </div>

        {/* Pipeline Diagram Layout */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center mb-12">
          {MARKETPLACE_PIPELINE.map((item, idx) => {
            const isLast = idx === MARKETPLACE_PIPELINE.length - 1;
            return (
              <Fragment key={item.step}>
                <div className="p-5 rounded-2xl bg-surface-pure shadow-sm text-center flex flex-col items-center border border-border-subtle">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${item.badgeClass}`}
                  >
                    <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                  </div>
                  <p className="font-label-md text-label-md font-bold text-on-surface">
                    {item.title}
                  </p>
                  <p className="text-xs text-text-muted mt-1">{item.description}</p>
                </div>

                {!isLast && (
                  <div className="flex justify-center text-text-muted py-2 md:py-0">
                    <span className="material-symbols-outlined text-[28px] rotate-90 md:rotate-0 text-primary-container">
                      arrow_forward
                    </span>
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>

        {/* Highlight Mission Box */}
        <div className="p-6 lg:p-8 rounded-3xl bg-surface-pure shadow-sm flex flex-col sm:flex-row items-center gap-6 border border-border-subtle">
          <div className="w-14 h-14 rounded-2xl bg-brand-orange-subtle text-primary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[32px]">shield_with_heart</span>
          </div>
          <div>
            <h4 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-1">
              Our Core Commitment
            </h4>
            <p className="font-body-md text-body-md text-text-muted">
              GONGO does not own vehicles. We empower local mobility entrepreneurs through intelligent
              distribution software while protecting customer safety, verified roadworthiness, and fair
              pricing.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MarketplaceArchitecture;
