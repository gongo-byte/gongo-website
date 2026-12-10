import { PARTNER_BENEFITS } from '../../constants/landingConfig';
import { LANDING_ASSETS } from '../../constants/landingAssets';
import { LandingImage } from './LandingImage';

export function PartnerSection() {
  const scrollToAppSection = (e) => {
    e.preventDefault();
    const appSection = document.getElementById('partner-app-section');
    if (appSection) {
      appSection.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', '#partner-app-section');
    }
  };

  return (
    <section id="partners" className="w-full bg-surface-container-low text-on-surface py-20 lg:py-28 border-y border-border-subtle">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Side Copy & Benefits */}
          <div className="lg:col-span-6 flex flex-col items-start space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-orange-subtle text-primary font-label-sm text-label-sm font-semibold">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span>Partner Fleet Growth</span>
            </div>

            <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-extrabold tracking-tight">
              Turn Your Vehicles Into More Bookings.
            </h2>

            <p className="font-body-lg text-body-lg text-text-muted leading-relaxed">
              Join the GONGO marketplace and access thousands of verified customers looking for
              their next bike or car rental. Maintain complete control of your fleet while we
              maximize your occupancy.
            </p>

            {/* Benefits List */}
            <div className="space-y-4 w-full pt-2">
              {PARTNER_BENEFITS.map((benefit, index) => (
                <div key={index} className="flex items-start gap-3.5">
                  <span className="material-symbols-outlined text-primary-container text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <p className="font-body-md text-body-md text-on-surface">
                    <span className="font-bold text-on-surface">{benefit.title}: </span>
                    <span className="text-text-muted">{benefit.description}</span>
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <a
                href="#partner-app-section"
                onClick={scrollToAppSection}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary-container text-on-primary hover:bg-brand-orange-hover font-label-md text-label-md font-semibold transition-all shadow-md cursor-pointer"
              >
                <span>Get the Partner App</span>
                <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
              </a>
            </div>
          </div>

          {/* Right Side Showroom Imagery */}
          <div className="lg:col-span-6 relative">
            <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-xl bg-surface-container border border-border-subtle">
              <LandingImage
                src={LANDING_ASSETS.partnerShowroom}
                alt="Professional rental showroom manager with clean vehicles"
                className="w-full h-full object-cover"
                fallbackIcon="storefront"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

              {/* Metric Floating Box */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl backdrop-blur-md bg-surface-pure/95 text-on-surface flex items-center justify-between shadow-lg border border-border-subtle">
                <div>
                  <p className="font-stat-display text-stat-display font-black text-primary-container leading-none">
                    +38%
                  </p>
                  <p className="font-label-sm text-label-sm text-text-muted mt-1">
                    Average Revenue Increase in First 60 Days
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary-container/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary-container text-[24px]">
                    trending_up
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PartnerSection;
