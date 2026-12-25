import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductThumbProps {
  src?: string;
  alt: string;
  size?: 'xs' | 'sm' | 'md';
}

const SIZE_MAP = {
  xs: 'h-9 w-9 rounded-md',
  sm: 'h-11 w-11 rounded-md',
  md: 'h-12 w-12 rounded-lg',
};

export const ProductThumb: React.FC<ProductThumbProps> = ({
  src,
  alt,
  size = 'md',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${SIZE_MAP[size]} flex shrink-0 items-center justify-center border border-[#232D42] bg-[#182032] text-[#66758F]`}
        aria-label={alt}
      >
        <Package className="h-4 w-4" strokeWidth={1.6} />
      </div>
    );
  }

  return (
    <div
      className={`${SIZE_MAP[size]} shrink-0 overflow-hidden border border-[#232D42] bg-[#182032]`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
        loading="lazy"
      />
    </div>
  );
};
