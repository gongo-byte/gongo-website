import { LANDING_ASSETS } from '../../constants/landingAssets';
import { LandingImage } from './LandingImage';
import { QuickVehicleFinder } from './QuickVehicleFinder';

export function HeroSection({ onSearch }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      className="relative w-full max-w-7xl mx-auto px-6 lg:px-12 pt-8 pb-16 lg:pt-14 lg:pb-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Hero Left Content */}
        <div className="lg:col-span-7 flex flex-col items-start space-y-6">
          {/* Marketplace Trust Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container border-0 shadow-sm text-on-surface">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-label-sm text-label-sm tracking-wide text-on-surface-variant font-semibold">
              Verified Partner Marketplace · Zero Vehicle Ownership
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="font-display-hero text-display-hero-mobile lg:text-display-hero tracking-tight text-on-surface font-extrabold max-w-2xl">
            Rent the Ride. <br />
            <span className="text-primary-container">Own the Journey.</span>
          </h1>

          {/* Supporting Value Copy */}
          <p className="font-body-lg text-body-lg text-text-muted max-w-xl">
            Discover verified bikes and cars from trusted rental partners near you. Book easily, pay
            securely, and ride with unmatched confidence across India.
          </p>

          {/* CTA Cluster */}
          <div className="flex flex-wrap items-center gap-4 pt-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => scrollTo('categories')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-primary-container text-on-primary hover:bg-brand-orange-hover font-label-md text-label-md font-semibold transition-all shadow-md hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Explore Vehicles</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <button
              type="button"
              onClick={() => scrollTo('partners')}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold transition-colors shadow-sm cursor-pointer"
            >
              Become a Partner
            </button>
          </div>

          {/* Fast Inline Ride Finder Widget */}
          <QuickVehicleFinder onSearch={onSearch} />
        </div>

        {/* Hero Right Dynamic Visual Frame */}
        <div className="lg:col-span-5 relative w-full">
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl bg-surface-container">
            <LandingImage
              src={LANDING_ASSETS.hero}
              alt="A modern SUV and adventure motorcycle parked with city skyline at twilight"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              fallbackIcon="directions_car"
              loading="eager"
            />

            {/* Subtle Dark Scrim Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

            {/* Top-Left Floating Badge */}
            <div className="absolute top-4 left-4 backdrop-blur-md bg-surface/90 rounded-xl px-3.5 py-2 shadow-md flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <div>
                <p className="font-label-sm text-label-sm font-bold text-on-surface leading-none">
                  500+ Vehicles
                </p>
                <p className="text-[10px] text-text-muted font-medium">Available nearby</p>
              </div>
            </div>

            {/* Bottom-Right Floating Badge */}
            <div className="absolute bottom-4 right-4 backdrop-blur-md bg-surface/90 rounded-xl px-3.5 py-2 shadow-md flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-orange-subtle flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-[18px]">verified</span>
              </div>
              <div>
                <p className="font-label-sm text-label-sm font-bold text-on-surface leading-none">
                  100+ Verified Partners
                </p>
                <p className="text-[10px] text-text-muted font-medium">Inspected &amp; Approved</p>
              </div>
            </div>

            {/* Bottom-Left Floating Micro-Trust Badge */}
            <div className="absolute bottom-4 left-4 hidden sm:flex backdrop-blur-md bg-inverse-surface/85 text-inverse-on-surface rounded-xl px-3 py-1.5 shadow-md items-center gap-1.5">
              <span className="material-symbols-outlined text-emerald-400 text-[16px]">
                lock_clock
              </span>
              <span className="text-[11px] font-medium tracking-tight">
                Instant Online Booking
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
