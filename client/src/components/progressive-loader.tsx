import { useState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

interface ProgressiveLoaderProps {
  src?: string;
  alt?: string;
  className?: string;
  fallback?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
  children?: React.ReactNode;
  type?: 'image' | 'audio' | 'component';
}

export default function ProgressiveLoader({ 
  src, 
  alt, 
  className = "", 
  fallback,
  onLoad,
  onError,
  children,
  type = 'component'
}: ProgressiveLoaderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Handle loading based on type
  useEffect(() => {
    if (!isVisible) return;

    if (type === 'image' && src) {
      const img = new Image();
      img.onload = () => {
        setIsLoading(false);
        onLoad?.();
      };
      img.onerror = () => {
        setHasError(true);
        setIsLoading(false);
        onError?.();
      };
      img.src = src;
    } else if (type === 'audio' && src) {
      const audio = new Audio();
      audio.oncanplaythrough = () => {
        setIsLoading(false);
        onLoad?.();
      };
      audio.onerror = () => {
        setHasError(true);
        setIsLoading(false);
        onError?.();
      };
      audio.src = src;
    } else if (type === 'component') {
      // Simulate component loading
      const timer = setTimeout(() => {
        setIsLoading(false);
        onLoad?.();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isVisible, src, type, onLoad, onError]);

  const LoadingSpinner = () => (
    <div className="flex items-center justify-center p-8">
      <div className="relative">
        <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
        <div className="absolute inset-0 h-8 w-8 border-2 border-emerald-400/20 rounded-full animate-pulse" />
      </div>
    </div>
  );

  const ErrorFallback = () => (
    <div className="flex items-center justify-center p-8 text-white/60">
      <div className="text-center">
        <div className="text-2xl mb-2">⚠️</div>
        <p className="text-sm">Failed to load content</p>
      </div>
    </div>
  );

  return (
    <div ref={elementRef} className={className}>
      {!isVisible ? (
        <div className="w-full h-32 glass-effect rounded-lg animate-pulse flex items-center justify-center">
          <div className="w-6 h-6 bg-white/20 rounded-full animate-bounce" />
        </div>
      ) : isLoading ? (
        fallback || <LoadingSpinner />
      ) : hasError ? (
        <ErrorFallback />
      ) : type === 'image' && src ? (
        <img 
          src={src} 
          alt={alt} 
          className="w-full h-auto object-cover rounded-lg transition-opacity duration-300"
          style={{ opacity: isLoading ? 0 : 1 }}
        />
      ) : (
        children
      )}
    </div>
  );
}

// Specialized components for common use cases
export function ProgressiveImage({ src, alt, className, onLoad, onError }: Omit<ProgressiveLoaderProps, 'type' | 'children'>) {
  return (
    <ProgressiveLoader
      src={src}
      alt={alt}
      className={className}
      type="image"
      onLoad={onLoad}
      onError={onError}
    />
  );
}

export function ProgressiveAudio({ src, onLoad, onError, children }: Omit<ProgressiveLoaderProps, 'type' | 'alt'>) {
  return (
    <ProgressiveLoader
      src={src}
      type="audio"
      onLoad={onLoad}
      onError={onError}
    >
      {children}
    </ProgressiveLoader>
  );
}

// Hook for progressive data loading
export function useProgressiveData<T>(
  fetchFn: () => Promise<T>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isCancelled = false;
    
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const result = await fetchFn();
        
        if (!isCancelled) {
          setData(result);
          setIsLoading(false);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err instanceof Error ? err : new Error('Unknown error'));
          setIsLoading(false);
        }
      }
    };

    loadData();
    
    return () => {
      isCancelled = true;
    };
  }, dependencies);

  return { data, isLoading, error };
}