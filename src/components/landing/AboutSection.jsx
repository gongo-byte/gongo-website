import { ABOUT_PILLARS } from '../../constants/landingConfig';
import { LANDING_ASSETS } from '../../constants/landingAssets';
import { LandingImage } from './LandingImage';

export function AboutSection() {
  return (
    <section id="about" className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* About Left Text & Pillars */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold">
            About Our Mission
          </div>

          <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-bold tracking-tight">
            Moving Cities, <br />
            One Ride at a Time.
          </h2>

          <p className="font-body-lg text-body-lg text-text-muted leading-relaxed">
            GONGO is building India&apos;s most trusted decentralized marketplace for vehicle rentals,
            connecting daily commuters and explorers with independently verified vehicle owners
            through a friction-free digital experience.
          </p>

          <p className="font-body-md text-body-md text-text-muted leading-relaxed">
            Our goal is simple: make renting a high-performance motorcycle or comfortable car as
            predictable and easy as booking a flight or ordering a cab, with zero asset-heavy friction.
          </p>

          {/* Pillars */}
          <div className="grid grid-cols-3 gap-4 pt-4 text-center">
            {ABOUT_PILLARS.map((pillar, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-surface-container-low border border-border-subtle"
              >
                <span
                  className={`font-headline-sm text-headline-sm font-extrabold ${
                    pillar.highlightOrange ? 'text-primary-container' : 'text-on-surface'
                  }`}
                >
                  {pillar.stat}
                </span>
                <p className="text-xs text-text-muted mt-1 font-semibold">{pillar.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Feature Visual Collage */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-md bg-surface-container">
            <LandingImage
              src={LANDING_ASSETS.aboutTouring}
              alt="Two travellers packing luggage onto touring motorcycle by sunrise"
              className="w-full h-full object-cover"
              fallbackIcon="two_wheeler"
              loading="lazy"
            />
          </div>
          <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-md bg-surface-container mt-8">
            <LandingImage
              src={LANDING_ASSETS.aboutHub}
              alt="Clean top-tier vehicle rental hub interior with digital check-in screens"
              className="w-full h-full object-cover"
              fallbackIcon="storefront"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
