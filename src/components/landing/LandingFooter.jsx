import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { GONGO_PARTNER_PLAY_STORE_URL } from '../../constants/landingConfig';
import { LANDING_ASSETS } from '../../constants/landingAssets';
import { LandingImage } from './LandingImage';

export function LandingFooter() {
  const navigate = useNavigate();

  const handleScrollTo = (e, targetId) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', `#${targetId}`);
    }
  };

  const handleLoginClick = (e) => {
    e.preventDefault();
    navigate(ROUTES.LOGIN);
  };

  return (
    <footer className="w-full bg-[#0B0B0B] text-inverse-on-surface pt-16 pb-12 border-t border-[#1E1E1E]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-[#1E1E1E]">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <LandingImage
                alt="GONGO Brand Wordmark"
                className="h-8 w-auto object-contain"
                src={LANDING_ASSETS.logo}
                fallbackIcon="directions_car"
              />
              <span className="font-headline-sm text-headline-sm text-surface-pure font-bold tracking-tight">
                GONGO
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-text-placeholder max-w-sm">
              A trusted marketplace connecting riders with verified vehicle rental partners across
              prime urban zones and travel corridors.
            </p>
            <div className="pt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#181818] border border-[#282828] text-xs font-medium text-surface-pure">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Verified India Marketplace
              </span>
            </div>
          </div>

          {/* Company Links */}
          <div className="space-y-3">
            <h3 className="font-label-md text-label-md text-surface-pure font-semibold uppercase tracking-wider">
              Company
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="#about"
                  onClick={(e) => handleScrollTo(e, 'about')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => handleScrollTo(e, 'how-it-works')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleScrollTo(e, 'contact')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Partners Links */}
          <div className="space-y-3">
            <h3 className="font-label-md text-label-md text-surface-pure font-semibold uppercase tracking-wider">
              Partners
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href={GONGO_PARTNER_PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Become a Partner
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleLoginClick}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer text-left"
                >
                  Partner Login
                </button>
              </li>
              <li>
                <a
                  href="#partners"
                  onClick={(e) => handleScrollTo(e, 'partners')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Partner Benefits
                </a>
              </li>
            </ul>
          </div>

          {/* Franchise Links */}
          <div className="space-y-3">
            <h3 className="font-label-md text-label-md text-surface-pure font-semibold uppercase tracking-wider">
              Franchise
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="#franchise"
                  onClick={(e) => handleScrollTo(e, 'franchise')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Become a Franchise Partner
                </a>
              </li>
              <li>
                <a
                  href="#franchise"
                  onClick={(e) => handleScrollTo(e, 'franchise')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Franchise Enquiry
                </a>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div className="space-y-3">
            <h3 className="font-label-md text-label-md text-surface-pure font-semibold uppercase tracking-wider">
              Support
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleScrollTo(e, 'contact')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Help Center
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleScrollTo(e, 'contact')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Contact Us
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleScrollTo(e, 'contact')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleScrollTo(e, 'contact')}
                  className="font-body-sm text-body-sm text-text-placeholder hover:text-surface-pure transition-colors cursor-pointer"
                >
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body-sm text-body-sm text-text-muted text-center sm:text-left">
            © 2026 GONGO. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span
              aria-label="Verified Regional Network"
              className="text-text-muted hover:text-surface-pure transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">verified</span>
            </span>
            <span
              aria-label="Support Communications"
              className="text-text-muted hover:text-surface-pure transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">headset_mic</span>
            </span>
            <span
              aria-label="Global Marketplace Standards"
              className="text-text-muted hover:text-surface-pure transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">language</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default LandingFooter;
