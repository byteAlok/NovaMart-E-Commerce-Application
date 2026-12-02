import { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * Renders an uploaded or external image with loading shimmer and broken-image fallback.
 */
export function MediaImage({
  src,
  alt,
  fallbackIcon: FallbackIcon = ImageOff,
  iconClassName = 'h-8 w-8',
  fallbackClassName = 'text-slate-400 dark:text-slate-500',
  className = 'h-full w-full object-contain',
  wrapperClassName = 'relative flex h-full w-full items-center justify-center',
  loading,
}) {
  const imgRef = useRef(null);
  const [status, setStatus] = useState(src ? 'loading' : 'error');

  useEffect(() => {
    if (!src) {
      setStatus('error');
      return;
    }

    if (imgRef.current?.complete) {
      setStatus(imgRef.current.naturalWidth > 0 ? 'loaded' : 'error');
      return;
    }

    setStatus('loading');
  }, [src]);

  if (!src || status === 'error') {
    return (
      <div className={`${wrapperClassName} ${fallbackClassName}`}>
        <FallbackIcon className={iconClassName} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={wrapperClassName}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse rounded-[inherit] bg-slate-200/80 dark:bg-slate-700/40"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`${className} transition-opacity duration-200 ${
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
