import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { landingService } from '../../services/landing.service';
import { VEHICLE_SEARCH_TYPES, SEARCH_CITIES } from '../../constants/landingConfig';

/**
 * Format local date as YYYY-MM-DD without UTC timezone drift.
 */
function getLocalDateString(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function QuickVehicleFinder({ onSearch }) {
  const navigate = useNavigate();
  const today = getLocalDateString();

  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [vehicleType, setVehicleType] = useState('all');
  const [city, setCity] = useState('all');
  const [pickupDate, setPickupDate] = useState(today);

  const [searchState, setSearchState] = useState('idle'); // 'idle' | 'loading' | 'success' | 'empty' | 'error'
  const [searchResults, setSearchResults] = useState([]);
  const [searchError, setSearchError] = useState('');
  const [totalFound, setTotalFound] = useState(0);

  // Fetch real categories and operational cities on mount
  useEffect(() => {
    let isMounted = true;

    Promise.all([
      landingService.getLandingCategories().catch(() => VEHICLE_SEARCH_TYPES),
      landingService.getCities().catch(() => SEARCH_CITIES),
    ]).then(([cats, cts]) => {
      if (!isMounted) return;

      if (Array.isArray(cats) && cats.length > 0) {
        setCategories(cats);
      } else {
        setCategories(VEHICLE_SEARCH_TYPES);
      }

      if (Array.isArray(cts) && cts.length > 0) {
        setCities(cts);
      } else {
        setCities(SEARCH_CITIES);
      }

      setLoadingOptions(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent past date search
    if (pickupDate < today) {
      setSearchState('error');
      setSearchError('Pickup date cannot be in the past. Please select today or a future date.');
      return;
    }

    if (searchState === 'loading') return;

    setSearchState('loading');
    setSearchError('');
    setSearchResults([]);

    try {
      const criteria = {
        vehicleType: vehicleType !== 'all' ? vehicleType : undefined,
        city: city !== 'all' ? city : undefined,
        pickupDate,
      };

      const result = await landingService.searchVehicles(criteria);
      const list = Array.isArray(result?.vehicles) ? result.vehicles : [];
      const total = typeof result?.total === 'number' ? result.total : list.length;

      if (list.length === 0) {
        setSearchState('empty');
        setSearchResults([]);
        setTotalFound(0);
      } else {
        setSearchState('success');
        setSearchResults(list);
        setTotalFound(total);
      }

      if (onSearch) {
        onSearch(criteria, list);
      }
    } catch (err) {
      setSearchState('error');
      setSearchError(err.message || 'Unable to fetch rides. Please check connection and try again.');
    }
  };

  const handleNavigateToFleet = () => {
    const params = new URLSearchParams();
    if (vehicleType && vehicleType !== 'all') params.set('type', vehicleType);
    if (city && city !== 'all') params.set('city', city);
    if (pickupDate) params.set('date', pickupDate);
    navigate(`/vehicles?${params.toString()}`);
  };

  return (
    <div className="w-full mt-4 p-4 lg:p-5 rounded-2xl bg-surface-pure shadow-md border border-border-subtle">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary-container text-[20px]">
            tune
          </span>
          <span className="font-label-md text-label-md text-on-surface font-bold uppercase tracking-wider">
            Quick Vehicle Finder
          </span>
        </div>
        {loadingOptions && (
          <span className="text-xs text-text-muted flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-primary-container animate-ping" />
            Loading live inventory...
          </span>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div>
          <label
            htmlFor="finder-v-type"
            className="block font-label-sm text-label-sm font-semibold text-text-muted mb-1"
          >
            Vehicle Type
          </label>
          <select
            id="finder-v-type"
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            disabled={searchState === 'loading'}
            className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all cursor-pointer disabled:opacity-60"
          >
            <option value="all">All Vehicle Types</option>
            {categories.map((type) => {
              const val = type.slug || type.code || type.value || type.name;
              const label = type.name || type.label || val;
              return (
                <option key={type.id || val} value={val}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label
            htmlFor="finder-city-select"
            className="block font-label-sm text-label-sm font-semibold text-text-muted mb-1"
          >
            City / Zone
          </label>
          <select
            id="finder-city-select"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={searchState === 'loading'}
            className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all cursor-pointer disabled:opacity-60"
          >
            <option value="all">All Cities</option>
            {cities.map((c) => {
              const val = c.city || c.name || c.value;
              const label = c.name || c.city || c.label || val;
              const state = c.state ? `, ${c.state}` : '';
              return (
                <option key={c.id || val} value={val}>
                  {label}{state}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label
            htmlFor="finder-pickup-date"
            className="block font-label-sm text-label-sm font-semibold text-text-muted mb-1"
          >
            Pickup Date
          </label>
          <input
            id="finder-pickup-date"
            type="date"
            value={pickupDate}
            min={today}
            disabled={searchState === 'loading'}
            onChange={(e) => setPickupDate(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-pure focus:ring-2 focus:ring-primary-container transition-all cursor-pointer disabled:opacity-60"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={searchState === 'loading'}
            className="w-full h-11 px-4 rounded-lg bg-primary-container hover:bg-brand-orange-hover text-on-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {searchState === 'loading' ? (
              <>
                <span className="material-symbols-outlined text-[18px] animate-spin">
                  refresh
                </span>
                <span>Searching...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">search</span>
                <span>Find Rides</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* State: Empty Result State */}
      {searchState === 'empty' && (
        <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 flex items-start gap-3">
          <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-[22px] shrink-0 mt-0.5">
            info
          </span>
          <div className="text-sm">
            <p className="font-semibold">No vehicles available for the selected location and date.</p>
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
              Try selecting "All Vehicle Types" or searching in another operational zone such as Bangalore, Bhopal, or Delhi.
            </p>
          </div>
        </div>
      )}

      {/* State: Error State */}
      {searchState === 'error' && (
        <div className="mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-900 dark:text-red-200 flex items-start gap-3">
          <span className="material-symbols-outlined text-red-600 dark:text-red-400 text-[22px] shrink-0 mt-0.5">
            error
          </span>
          <div className="text-sm">
            <p className="font-semibold">Vehicle Search Error</p>
            <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">{searchError}</p>
          </div>
        </div>
      )}

      {/* State: Success State with Available Vehicles Preview & Navigation */}
      {searchState === 'success' && searchResults.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border-subtle">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-label-md text-label-md font-bold text-on-surface">
                {totalFound} Available {totalFound === 1 ? 'Vehicle' : 'Vehicles'} Found
              </span>
              <span className="text-xs text-text-muted">
                ({city !== 'all' ? city : 'All zones'} on {pickupDate})
              </span>
            </div>
            <button
              type="button"
              onClick={handleNavigateToFleet}
              className="text-xs font-semibold text-primary-container hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Explore full fleet</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {searchResults.slice(0, 3).map((v) => (
              <div
                key={v.id}
                className="p-3 rounded-xl bg-surface-container-low border border-border-subtle flex flex-col justify-between hover:border-primary-container transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary-container">
                      {v.categoryName || v.categorySlug || 'Vehicle'}
                    </span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                      Available
                    </span>
                  </div>
                  <h4 className="font-label-md text-label-md font-bold text-on-surface line-clamp-1">
                    {v.name || `${v.make || ''} ${v.model || ''}`}
                  </h4>
                  <p className="text-xs text-text-muted mt-0.5 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">location_on</span>
                    <span className="truncate">{v.location || v.city || 'Central Hub'}</span>
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-border-subtle/60 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-text-muted">From</span>
                    <p className="text-xs font-bold text-on-surface">
                      ₹{v.pricePerDay || v.price || 499}
                      <span className="text-[10px] font-normal text-text-muted"> /day</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNavigateToFleet}
                    className="px-2.5 py-1 rounded-lg bg-surface-pure hover:bg-surface-container text-on-surface text-xs font-semibold border border-border-subtle cursor-pointer transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>

          {searchResults.length > 3 && (
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={handleNavigateToFleet}
                className="text-xs font-semibold text-on-surface-variant hover:text-on-surface hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>+ {searchResults.length - 3} more vehicles available in this search</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default QuickVehicleFinder;
