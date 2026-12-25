import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#232D42] bg-[#161E2F]">
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="2.2" height="16" rx="1.1" fill="#E6ECF5" />
          <rect x="7.4" y="4" width="1.6" height="16" rx="0.8" fill="#93A1B8" />
          <rect x="11.2" y="4" width="2.6" height="16" rx="1.3" fill="#E6ECF5" />
          <path
            d="M16.4 5.2L20.5 12L16.4 18.8"
            stroke="#22E5A8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <span className="font-display text-[17px] font-bold tracking-tight text-[#E6ECF5] whitespace-nowrap">
          Штрих
        </span>
      )}
    </div>
  );
};
