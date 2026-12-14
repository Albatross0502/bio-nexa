import React from 'react';
import { BadgeVariant, getBadgeVariantClasses } from './tokens';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  icon,
  className = '',
  children,
  ...rest
}) => {
  return (
    <span className={`${getBadgeVariantClasses(variant)} ${className}`.trim()} {...rest}>
      {icon && (
        <span className="shrink-0 flex items-center" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
};
