import { useState } from 'react';
import { Package } from 'lucide-react';

interface ListingImageProps {
  src: string | null;
  alt: string;
  category: string;
  className?: string;
}

export function ListingImage({ src, alt, category, className = 'w-full h-44' }: ListingImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-slate-100 via-slate-50 to-indigo-50/70 flex flex-col items-center justify-center px-4 text-center border-b border-slate-100`}
        aria-label={alt}
      >
        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-500 mb-2">
          <Package className="w-5 h-5" />
        </div>
        <span className="text-xs font-medium text-slate-600 truncate max-w-full">{category}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${className} object-cover bg-slate-100`}
    />
  );
}
