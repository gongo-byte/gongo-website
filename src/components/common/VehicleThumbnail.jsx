import React, { useState, useEffect } from 'react';
import { Car } from 'lucide-react';
import { supabase } from '../../app/config/supabase';

// Shared module-level cache for signed URLs to avoid duplicate network requests
const signedUrlCache = new Map();

/**
 * VehicleThumbnail renders a vehicle image with support for:
 * - Direct HTTP/HTTPS presigned URLs (from backend)
 * - Raw Supabase storage keys (with automatic async signed URL resolution)
 * - Safe fallback to professional neutral Car icon on error or missing image
 * - Fixed aspect ratio & object-cover
 * - Zero external placeholder/stock images
 */
export function VehicleThumbnail({
  src,
  alt = 'Vehicle',
  className = 'w-12 h-12 rounded-xl',
  iconClassName = 'w-5 h-5 text-gray-400 dark:text-gray-500',
}) {
  const [resolvedUrl, setResolvedUrl] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setHasError(false);

    if (!src || typeof src !== 'string' || !src.trim()) {
      setResolvedUrl(null);
      return;
    }

    const cleanSrc = src.trim();

    // 1. Direct absolute URLs
    if (cleanSrc.startsWith('http://') || cleanSrc.startsWith('https://')) {
      setResolvedUrl(cleanSrc);
      return;
    }

    // 2. Check in-memory cache
    if (signedUrlCache.has(cleanSrc)) {
      setResolvedUrl(signedUrlCache.get(cleanSrc));
      return;
    }

    // 3. Resolve storage key via Supabase signed URL
    let isMounted = true;
    setIsLoading(true);

    const isDoc = cleanSrc.includes('/documents/') || cleanSrc.includes('/kyc/');
    const bucket = isDoc
      ? 'gongo-partner-documents'
      : 'gongo-uploads';

    supabase.storage
      .from(bucket)
      .createSignedUrl(cleanSrc, 3600)
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (!error && data?.signedUrl) {
          signedUrlCache.set(cleanSrc, data.signedUrl);
          setResolvedUrl(data.signedUrl);
        } else {
          setHasError(true);
        }
      })
      .catch(() => {
        if (isMounted) setHasError(true);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [src]);

  return (
    <div
      className={`relative overflow-hidden bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border flex items-center justify-center shrink-0 shadow-xs ${className}`}
    >
      {resolvedUrl && !hasError ? (
        <img
          src={resolvedUrl}
          alt={alt}
          className="w-full h-full object-cover transition-opacity duration-200"
          loading="lazy"
          onError={() => {
            setHasError(true);
          }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-dark-elevated/50">
          <Car className={iconClassName} />
        </div>
      )}
    </div>
  );
}

export default VehicleThumbnail;
