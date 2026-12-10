import { useState, useEffect } from 'react';
import {
  LandingHeader,
  HeroSection,
  TrustStats,
  HowItWorks,
  VehicleCategories,
  WhyGongo,
  MarketplaceArchitecture,
  PartnerSection,
  PartnerEnquiryForm,
  PartnerAppPromotionSection,
  FranchiseSection,
  AboutSection,
  ContactSection,
  LandingFooter,
} from '../../components/landing';

export function LandingPage() {
  const [selectedCategoryOverride, setSelectedCategoryOverride] = useState(null);

  useEffect(() => {
    document.title = 'GONGO | India’s Verified Vehicle Rental Marketplace';

    // Handle hash scrolling on page mount (e.g. #categories, #partners)
    const hash = window.location.hash;
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, []);

  const handleHeroSearch = (criteria) => {
    if (criteria?.vehicleType && criteria.vehicleType !== 'all') {
      setSelectedCategoryOverride(criteria.vehicleType);
    }
    const categoriesSection = document.getElementById('categories');
    if (categoriesSection) {
      categoriesSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-background font-body-md text-on-surface antialiased selection:bg-brand-orange-hover selection:text-white">
      {/* 1. Header / Navbar */}
      <LandingHeader />

      {/* Main Content Area (Offset fixed header) */}
      <main className="w-full pt-20 bg-background">
        <div className="flex flex-col w-full text-on-surface">
          {/* 2. Hero Section with Quick Vehicle Finder */}
          <HeroSection onSearch={handleHeroSearch} />

          {/* 3. Trust & Stats Strip */}
          <TrustStats />

          {/* 4. How GONGO Works */}
          <HowItWorks />

          {/* 5. Vehicle Categories */}
          <VehicleCategories
            selectedCategory={selectedCategoryOverride || 'all'}
            onSelectCategory={setSelectedCategoryOverride}
          />

          {/* 6. Why GONGO (3x2 Feature Grid) */}
          <WhyGongo />

          {/* 7. Marketplace Architecture */}
          <MarketplaceArchitecture />

          {/* 8. For Rental Partners (Obsidian Dark) */}
          <PartnerSection />

          {/* 9. Partner App Promotion (Replaces former enquiry form) */}
          <PartnerAppPromotionSection />

          {/* 10. Franchise Expansion & Application Form */}
          <FranchiseSection />

          {/* 11. About GONGO */}
          <AboutSection />

          {/* 12. Contact & Headquarters */}
          <ContactSection />
        </div>
      </main>

      {/* 13. Footer */}
      <LandingFooter />
    </div>
  );
}

export default LandingPage;
