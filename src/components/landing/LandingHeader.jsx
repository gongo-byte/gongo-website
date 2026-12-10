import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { NAV_LINKS, GONGO_PARTNER_PLAY_STORE_URL } from '../../constants/landingConfig';
import { LANDING_ASSETS } from '../../constants/landingAssets';
import { LandingImage } from './LandingImage';

export function LandingHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const navigate = useNavigate();

  // Highlight active section based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120;
      for (const link of NAV_LINKS) {
        const element = document.getElementById(link.id);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(link.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    setActiveSection(sectionId);

    const targetElement = document.getElementById(sectionId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
      // Update hash in URL without jumping
      window.history.pushState(null, '', `#${sectionId}`);
    }
  };

  const handleLoginClick = () => {
    setIsMobileMenuOpen(false);
    navigate(ROUTES.LOGIN);
  };

  const handleBecomePartnerClick = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsMobileMenuOpen(false);
    const targetElement = document.getElementById('partners') || document.getElementById('partner-app-section');
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', '#partners');
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-xl border-b border-border-subtle">
      <div className="h-20 max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <a
          href="#hero"
          onClick={(e) => handleNavClick(e, 'hero')}
          className="flex items-center gap-3 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded-lg"
          aria-label="GONGO Mobility Home"
        >
          <LandingImage
            alt="GONGO Brand Wordmark"
            className="h-8 w-auto object-contain"
            src={LANDING_ASSETS.logo}
            fallbackIcon="directions_car"
            loading="eager"
          />
          <span className="font-headline-sm text-headline-sm tracking-tight text-on-surface font-bold">
            GONGO
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-6" aria-label="Main Navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`transition-colors text-sm font-semibold ${
                  isActive
                    ? 'text-primary font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 shrink-0">
          {/* TEMPORARILY HIDDEN: Admin navbar Login button disabled in UI only. Restore when required. Do not remove authentication logic.
          <button
            type="button"
            onClick={handleLoginClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            Login
          </button>
          */}
          <button
            type="button"
            onClick={handleBecomePartnerClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary-container text-on-primary hover:bg-brand-orange-hover font-label-md text-label-md font-semibold transition-all shadow-sm cursor-pointer"
          >
            Become a Partner
          </button>
          {/* TEMPORARILY HIDDEN: Navbar profile icon hidden for UI purposes only. Restore when required. Do not remove authentication or profile logic.
          <button
            type="button"
            onClick={handleLoginClick}
            aria-label="Admin User Profile & Login"
            className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
          </button>
          */}

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileMenuOpen}
            className="xl:hidden p-2 text-on-surface-variant hover:text-on-surface rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[24px]">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          className="xl:hidden bg-surface border-b border-border-subtle shadow-xl px-6 py-6 transition-all duration-300 ease-in-out"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
        >
          <nav className="flex flex-col space-y-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.id)}
                className={`text-base font-semibold py-2 px-3 rounded-lg transition-colors ${
                  activeSection === link.id
                    ? 'bg-brand-orange-subtle text-primary font-bold'
                    : 'text-on-surface hover:bg-surface-container'
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 border-t border-border-subtle flex flex-col gap-3">
              {/* TEMPORARILY HIDDEN: Admin navbar Login button disabled in UI only. Restore when required. Do not remove authentication logic.
              <button
                type="button"
                onClick={handleLoginClick}
                className="w-full py-3 px-4 rounded-xl border border-border-subtle text-on-surface hover:bg-surface-container font-semibold text-center transition-colors cursor-pointer"
              >
                Login
              </button>
              */}
              <button
                type="button"
                onClick={handleBecomePartnerClick}
                className="w-full py-3 px-4 rounded-xl bg-primary-container hover:bg-brand-orange-hover text-on-primary font-semibold text-center shadow-md transition-all cursor-pointer"
              >
                Become a Partner
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default LandingHeader;
