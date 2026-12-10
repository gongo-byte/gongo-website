import { useState, useEffect } from 'react';
import { CATEGORY_FILTERS, VEHICLE_CATEGORIES } from '../../constants/landingConfig';
import { landingService } from '../../services/landing.service';
import { LandingImage } from './LandingImage';

export function VehicleCategories({
  selectedCategory = 'all',
  onSelectCategory,
}) {
  const [internalCategory, setInternalCategory] = useState('all');
  const [categories, setCategories] = useState(VEHICLE_CATEGORIES);

  const activeCategory = onSelectCategory ? selectedCategory : internalCategory;
  const handleSelect = onSelectCategory || setInternalCategory;

  useEffect(() => {
    let isMounted = true;
    landingService.getLandingCategories().then((data) => {
      if (isMounted && data && data.length > 0) {
        setCategories(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCategories =
    activeCategory === 'all'
      ? categories
      : categories.filter((cat) => cat.id === activeCategory);

  const handleCardClick = (catId) => {
    handleSelect(catId);
    const searchSection = document.getElementById('hero');
    if (searchSection) {
      searchSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="categories" className="w-full bg-surface-container-low py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-orange-subtle text-primary font-label-sm text-label-sm font-semibold mb-2">
              Verified Fleet Portfolio
            </div>
            <h2 className="font-headline-lg text-headline-lg-mobile lg:text-headline-lg text-on-surface font-bold tracking-tight">
              Find Your Perfect Ride
            </h2>
            <p className="font-body-md text-body-md text-text-muted mt-2">
              Curated fleets from top verified fleet owners and local mobility hubs.
            </p>
          </div>

          {/* Filter Pill Controls */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Category filters"
          >
            {CATEGORY_FILTERS.map((pill) => {
              const isActive = activeCategory === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelect(pill.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-primary-container text-on-primary shadow-sm'
                      : 'bg-surface-pure text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Category Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCategories.map((card) => (
            <div
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className="group flex flex-col rounded-2xl bg-surface-pure shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-border-subtle cursor-pointer"
            >
              <div className="relative w-full aspect-[4/3] bg-surface-container overflow-hidden">
                <LandingImage
                  src={card.image}
                  alt={card.altText || card.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  fallbackIcon={
                    card.id === 'bikes'
                      ? 'two_wheeler'
                      : card.id === 'cars'
                      ? 'directions_car'
                      : card.id === 'ev'
                      ? 'electric_car'
                      : 'moped'
                  }
                  loading="lazy"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-surface-pure/95 font-label-sm text-label-sm font-semibold text-on-surface shadow-xs">
                  {card.tag}
                </span>
              </div>

              <div className="p-5 flex flex-col flex-grow justify-between">
                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-xs text-text-muted font-medium">{card.sub}</span>
                    <span className="font-label-sm text-label-sm font-bold text-primary-container">
                      {card.price}
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-2">
                    {card.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-text-muted">
                    {card.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 flex items-center justify-between text-on-surface group-hover:text-primary-container transition-colors border-t border-border-subtle/50">
                  <span className="font-label-md text-label-md font-semibold">
                    {card.ctaText}
                  </span>
                  <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default VehicleCategories;
