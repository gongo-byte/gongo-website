import { GONGO_PARTNER_PLAY_STORE_URL } from '../../constants/landingConfig';

export function PartnerAppPromotionSection() {
  const benefits = [
    {
      icon: 'directions_car',
      title: 'Manage Your Fleet',
      description: 'Add and monitor your bikes, scooters, and cars in one centralized dashboard.',
    },
    {
      icon: 'calendar_month',
      title: 'Manage Bookings',
      description: 'Accept customer booking requests, view schedules, and track rental status in real time.',
    },
    {
      icon: 'tune',
      title: 'Control Availability',
      description: 'Update vehicle availability, block maintenance dates, and adjust pricing instantly.',
    },
    {
      icon: 'trending_up',
      title: 'Grow Your Business',
      description: 'Connect directly with verified customers looking to rent vehicles in your city.',
    },
  ];

  return (
    <section
      id="partner-app-section"
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-16 lg:py-24"
    >
      {/* Premium Light Container Card */}
      <div className="relative rounded-[32px] overflow-hidden bg-surface-pure border border-border-subtle shadow-xl p-8 sm:p-10 lg:p-14 text-on-surface">
        {/* Soft Ambient Warm Glow */}
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary-container/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-primary-container/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Headline, Description, 4 Feature Cards & CTAs */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-orange-subtle text-primary font-label-sm text-label-sm font-semibold">
              <span className="material-symbols-outlined text-[16px]">smartphone</span>
              <span>Official GONGO Partner App</span>
            </div>

            {/* Headline */}
            <h2 className="font-headline-lg text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-on-surface leading-tight">
              Manage Your Rental Business{' '}
              <span className="text-primary-container">
                with GONGO Partner
              </span>
            </h2>

            {/* Description */}
            <p className="text-text-muted text-base sm:text-lg leading-relaxed max-w-xl">
              List your bikes and cars, manage availability, receive booking requests, and grow
              your rental business with the GONGO Partner app.
            </p>

            {/* 4 Clean Feature Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full pt-1">
              {benefits.map((b, idx) => (
                <div
                  key={idx}
                  className="p-4.5 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-border-subtle transition-all duration-200 flex items-start gap-3.5 group shadow-sm hover:shadow"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary shadow-sm flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-[20px]">{b.icon}</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">
                      {b.title}
                    </h3>
                    <p className="text-xs text-text-muted mt-1 leading-relaxed">
                      {b.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full">
              <a
                href={GONGO_PARTNER_PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-7 py-4 rounded-xl bg-primary-container hover:bg-brand-orange-hover text-on-primary font-bold text-sm tracking-wide transition-all shadow-md hover:shadow-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">shop</span>
                <span>Get the GONGO Partner App</span>
              </a>

              <a
                href={GONGO_PARTNER_PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-4 rounded-xl bg-surface-container hover:bg-surface-container-high border border-border-subtle text-sm font-semibold text-on-surface transition-all cursor-pointer"
              >
                <span>Already a partner? Open the app</span>
                <span className="material-symbols-outlined text-[16px] text-primary-container">open_in_new</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-text-muted">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-emerald-600">verified</span>
                Verified on Google Play Store
              </span>
              <span className="text-border-subtle">•</span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-primary">bolt</span>
                Instant Booking Alerts
              </span>
              <span className="text-border-subtle">•</span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-blue-600">security</span>
                Verified Rider KYC
              </span>
            </div>
          </div>

          {/* Right Column: High-Fidelity Smartphone Device Mockup */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <div className="w-full max-w-[340px] rounded-[48px] p-3 bg-gradient-to-b from-[#2E2E34] via-[#1A1A1F] to-[#121215] shadow-2xl border border-neutral-700/60 relative">
              {/* Top Speaker & Punch-hole Camera */}
              <div className="relative flex items-center justify-center mb-2.5 pt-1">
                <div className="w-16 h-3.5 bg-black rounded-full flex items-center justify-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#18181B] border border-neutral-800" />
                </div>
              </div>

              {/* Inner Smartphone Screen Display */}
              <div className="rounded-[36px] overflow-hidden bg-[#0D0D10] border border-[#222228] p-4 text-white flex flex-col justify-between aspect-[9/18]">
                <div>
                  {/* Status Bar */}
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 px-1 pb-2 border-b border-neutral-800/80">
                    <span className="font-semibold text-neutral-200">9:41</span>
                    <div className="flex items-center gap-1.5 text-[12px]">
                      <span className="material-symbols-outlined text-[13px]">signal_cellular_4_bar</span>
                      <span className="material-symbols-outlined text-[13px]">wifi</span>
                      <span className="material-symbols-outlined text-[13px]">battery_full</span>
                    </div>
                  </div>

                  {/* App Brand Header */}
                  <div className="flex items-center justify-between mt-3 pb-3 border-b border-neutral-800/80">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF6B00] to-[#E65100] flex items-center justify-center text-white font-extrabold text-sm shadow-md">
                        G
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white tracking-wide">
                            GONGO Partner
                          </span>
                          <span className="material-symbols-outlined text-[13px] text-emerald-400">verified</span>
                        </div>
                        <p className="text-[10px] text-neutral-400">Bhopal Hub • Mandi Chouraha</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live
                    </span>
                  </div>

                  {/* Earnings & Fleet Pulse Card */}
                  <div className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-[#1C1C22] to-[#151518] border border-neutral-800 shadow-inner">
                    <div className="flex items-center justify-between text-[11px] text-neutral-400">
                      <span>Today's Earnings</span>
                      <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded text-[10px]">
                        +24.8%
                      </span>
                    </div>
                    <p className="text-2xl font-black text-white mt-1">₹5,420</p>
                    <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-neutral-800/70 text-[10px]">
                      <div>
                        <span className="text-neutral-400 block">Active Rentals</span>
                        <span className="text-white font-bold text-xs">6 Vehicles</span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block">Available Fleet</span>
                        <span className="text-[#FF8A3D] font-bold text-xs">14 Ready</span>
                      </div>
                    </div>
                  </div>

                  {/* Incoming Booking Request Alert Banner */}
                  <div className="mt-3 p-2.5 rounded-xl bg-[#FF6B00]/10 border border-[#FF6B00]/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#FF6B00] text-[18px]">
                        notifications_active
                      </span>
                      <div>
                        <p className="text-[11px] font-bold text-white leading-none">New Booking Request</p>
                        <p className="text-[10px] text-neutral-400 mt-0.5">Royal Enfield Classic 350 • 2 Days</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-[#FF6B00] text-white text-[10px] font-bold shadow-sm">
                      Accept
                    </span>
                  </div>

                  {/* Mini Fleet Inventory Rows */}
                  <div className="mt-3 space-y-1.5">
                    <div className="p-2 rounded-xl bg-[#16161B] border border-neutral-800/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#FF6B00] text-[16px]">two_wheeler</span>
                        <span className="text-[11px] font-medium text-neutral-200">Hunter 350</span>
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        Available
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-[#16161B] border border-neutral-800/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#FF6B00] text-[16px]">directions_car</span>
                        <span className="text-[11px] font-medium text-neutral-200">Hyundai Creta</span>
                      </div>
                      <span className="text-[10px] font-semibold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                        On Trip
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom App Navigation Mockup */}
                <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex items-center justify-around text-neutral-400">
                  <div className="flex flex-col items-center text-[#FF6B00]">
                    <span className="material-symbols-outlined text-[18px]">dashboard</span>
                    <span className="text-[8px] font-bold">Home</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="material-symbols-outlined text-[18px]">garage</span>
                    <span className="text-[8px]">Fleet</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                    <span className="text-[8px]">Bookings</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                    <span className="text-[8px]">Payouts</span>
                  </div>
                </div>
              </div>

              {/* Bottom Home Indicator Bar */}
              <div className="w-28 h-1 bg-neutral-600 rounded-full mx-auto mt-2" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PartnerAppPromotionSection;
