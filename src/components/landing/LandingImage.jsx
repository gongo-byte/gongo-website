import { useState } from 'react';

/**
 * Reusable image component with fallback handling.
 * Never shows broken image icons.
 */
export function LandingImage({
  src,
  alt = 'GONGO Vehicle Marketplace',
  className = '',
  fallbackSrc = null,
  fallbackIcon = 'directions_car',
  loading = 'lazy',
  ...props
}) {
  const [hasError, setHasError] = useState(false);
  const [useFallbackSrc, setUseFallbackSrc] = useState(false);

  const handleError = () => {
    if (fallbackSrc && !useFallbackSrc) {
      setUseFallbackSrc(true);
    } else {
      setHasError(true);
    }
  };

  if (hasError || !src) {
    return (
      <div
        className={`bg-surface-container flex items-center justify-center text-text-muted ${className}`}
        aria-label={alt}
        role="img"
      >
        <span className="material-symbols-outlined text-3xl text-primary-container/60">
          {fallbackIcon}
        </span>
      </div>
    );
  }

  const currentSrc = useFallbackSrc ? fallbackSrc : src;

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      onError={handleError}
      className={className}
      {...props}
    />
  );
}

export default LandingImage;
