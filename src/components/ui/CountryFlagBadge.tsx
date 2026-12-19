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
      className={`bio-flag-badge inline-flex items-center gap-2 font-bold whitespace-nowrap text-[#071D38] dark:text-white ${
        compact ? 'text-[15px]' : 'text-base sm:text-[15px]'
      } ${className}`}
      title={resolved.isWorldwide ? 'Worldwide opportunity' : `${resolved.country}`}
    >
      {resolved.isWorldwide ? (
        <Globe2
          className={`${compact ? 'w-5 h-5' : 'w-6 h-6 sm:w-7 sm:h-7'} text-[#0F7A6E] dark:text-[#66DCCB] shrink-0`}
          aria-hidden="true"
        />
      ) : (
        <span
          role="img"
          aria-label={`${resolved.country} flag`}
          className={`bio-flag-emoji leading-none select-none shrink-0 ${
            compact ? 'text-[1.45rem]' : 'text-[1.75rem]'
          }`}
        >
          {resolved.flag}
        </span>
      )}
      {showName && <span>{resolved.country}</span>}
    </span>
  );
};
