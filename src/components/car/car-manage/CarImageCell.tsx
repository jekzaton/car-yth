'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { CarFront } from 'lucide-react';

interface CarImageCellProps {
  src?: string | string[] | null;
  alt?: string;
  className?: string;
  width?: number;
  height?: number;
  fillParent?: boolean;
  priority?: boolean;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '/ythcar';
const FALLBACK_IMAGE = '/images/no-image.png';

function withBasePath(path: string): string {
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('blob:') ||
    path.startsWith('data:')
  ) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (BASE_PATH && normalizedPath.startsWith(`${BASE_PATH}/`)) {
    return normalizedPath;
  }

  return `${BASE_PATH}${normalizedPath}`;
}

function normalizeImagePath(src: string): string {
  const value = src.trim();
  if (!value) return '';

  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('blob:') ||
    value.startsWith('data:')
  ) {
    return value;
  }

  if (value.startsWith('public/')) {
    return value.replace(/^public/, '');
  }

  return value.startsWith('/') ? value : `/${value}`;
}

function getCoverImage(src: unknown): string | null {
  if (!src) return null;

  if (Array.isArray(src)) {
    const firstImage = src.find(
      (image): image is string =>
        typeof image === 'string' && image.trim() !== '',
    );
    return firstImage ? normalizeImagePath(firstImage) : null;
  }

  if (typeof src !== 'string') return null;

  const value = src.trim();
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(value);

    if (Array.isArray(parsed)) {
      const firstImage = parsed.find(
        (image): image is string =>
          typeof image === 'string' && image.trim() !== '',
      );
      return firstImage ? normalizeImagePath(firstImage) : null;
    }

    if (parsed && typeof parsed === 'object') {
      const data = parsed as { main?: unknown; images?: unknown };

      if (typeof data.main === 'string' && data.main.trim() !== '') {
        return normalizeImagePath(data.main);
      }

      if (Array.isArray(data.images)) {
        const firstImage = data.images.find(
          (image): image is string =>
            typeof image === 'string' && image.trim() !== '',
        );
        return firstImage ? normalizeImagePath(firstImage) : null;
      }
    }
  } catch {
    return normalizeImagePath(value);
  }

  return null;
}

export default function CarImageCell({
  src,
  alt = 'รูปภาพยานพาหนะ',
  className = '',
  width,
  height,
  fillParent = false,
  priority = false,
}: CarImageCellProps) {
  const coverImage = useMemo(() => getCoverImage(src), [src]);

  const fallbackSrc = withBasePath(FALLBACK_IMAGE);
  const primarySrc = coverImage ? withBasePath(coverImage) : fallbackSrc;

  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const isUsingFallback = !coverImage || failedSrc === primarySrc;
  const imageSrc = isUsingFallback ? fallbackSrc : primarySrc;
  const isLoaded = loadedSrc === imageSrc;

  const useFluidSize = fillParent || (!width && !height);

  return (
    <div
      className={`group/img bg-muted/30 relative shrink-0 overflow-hidden ${
        useFluidSize ? 'h-full w-full' : 'border-border rounded-xl border'
      } ${className}`}
      style={
        useFluidSize
          ? undefined
          : {
              width: width ?? 112,
              height: height ?? 80,
            }
      }
    >
      {!isLoaded && !fallbackFailed && (
        <div
          aria-hidden="true"
          className="bg-muted absolute inset-0 animate-pulse"
        />
      )}

      {fallbackFailed ? (
        <div className="flex h-full w-full items-center justify-center bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CarFront className="h-6 w-6" aria-hidden="true" />
        </div>
      ) : (
        <Image
          key={imageSrc}
          src={imageSrc}
          alt={alt}
          fill
          unoptimized
          priority={priority}
          sizes={width ? `${width}px` : '140px'}
          onLoad={() => setLoadedSrc(imageSrc)}
          onError={() => {
            if (!isUsingFallback) {
              setFailedSrc(primarySrc);
            } else {
              setFallbackFailed(true);
            }
          }}
          className={`h-full w-full transition-transform duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${
            isUsingFallback
              ? 'object-contain object-center p-2'
              : 'object-cover object-center group-hover/img:scale-105'
          }`}
        />
      )}
    </div>
  );
}
