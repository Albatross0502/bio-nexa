import React from 'react';
import { Globe2 } from 'lucide-react';
import { resolveCountryFlag } from '../../utils/countryFlags';

export interface CountryFlagBadgeProps {
  country?: string | null;
  location?: string | null;
  showName?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Displays a verified country flag + country name, or an explicit "Worldwide"
 * indicator when an opportunity is open globally or across multiple regions.
 */
export const CountryFlagBadge: React.FC<CountryFlagBadgeProps> = ({
  country,
  location,
  showName = true,
  compact = false,
  className = '',
}) => {
  const resolved = resolveCountryFlag(country, location);

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
        compact ? 'text-[11px]' : 'text-xs'
      } ${className}`}
      title={resolved.isWorldwide ? 'Worldwide opportunity' : `${resolved.country}`}
    >
      {resolved.isWorldwide ? (
        <Globe2
          className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#0F7A6E] dark:text-[#66DCCB] shrink-0`}
          aria-hidden="true"
        />
      ) : (
        <span
          role="img"
          aria-label={`${resolved.country} flag`}
          className="leading-none text-[1.05em] select-none shrink-0"
        >
          {resolved.flag}
        </span>
      )}
      {showName && <span>{resolved.country}</span>}
    </span>
  );
};
