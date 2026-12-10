import { useState, useEffect } from 'react';
import { landingService } from '../../services/landing.service';
import { DEFAULT_STATS } from '../../constants/landingConfig';

export function TrustStats() {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    landingService
      .getLandingStats()
      .then((data) => {
        if (isMounted && data) {
          setStats(data);
        }
      })
      .catch(() => {
        // Safe fallback maintains UI integrity on error
        if (isMounted) {
          setStats(DEFAULT_STATS);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="w-full bg-surface-container-low py-10" aria-label="Marketplace Trust Statistics">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 lg:gap-8 items-center text-center">
          {stats.map((stat, idx) => {
            const isLast = idx === stats.length - 1;
            return (
              <div
                key={stat.id || idx}
                className={`flex flex-col items-center ${
                  isLast ? 'col-span-2 md:col-span-1' : ''
                }`}
              >
                {stat.hasStar ? (
                  <div className="flex items-center gap-1 text-primary-container">
                    <span className="font-stat-display text-stat-display font-extrabold tracking-tight">
                      {loading ? '...' : stat.value}
                    </span>
                    <span
                      className="material-symbols-outlined text-[24px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  </div>
                ) : (
                  <span className="font-stat-display text-stat-display text-on-surface font-extrabold tracking-tight">
                    {loading ? '...' : stat.value}
                  </span>
                )}
                <span className="font-label-sm text-label-sm text-text-muted uppercase tracking-wider mt-1">
                  {stat.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default TrustStats;
