import React from 'react';
import { CardTint, getCardTintClasses } from './tokens';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tint?: CardTint;
  interactive?: boolean;
  padding?: 'none' | 'compact' | 'default' | 'spacious';
  as?: 'div' | 'article' | 'section';
}

const PADDING_MAP: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  compact: 'p-4 sm:p-5',
  default: 'p-5 sm:p-6',
  spacious: 'p-6 sm:p-8'
};

export const Card: React.FC<CardProps> = ({
  tint = 'default',
  interactive = false,
  padding = 'default',
  as = 'div',
  className = '',
  children,
  ...rest
}) => {
  const Component = as;
  const classes = `${getCardTintClasses(tint, interactive)} ${PADDING_MAP[padding]} ${className}`.trim();

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
};

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  className = ''
}) => {
  const isCentered = align === 'center';

  return (
    <div
      className={`flex flex-col ${
        isCentered
          ? 'items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between'
      } gap-4 mb-6 sm:mb-8 ${className}`.trim()}
    >
      <div className={isCentered ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className="bio-eyebrow mb-2">{eyebrow}</p>}
        <h2 className="bio-h2 text-[#13243B] dark:text-slate-100">{title}</h2>
        {description && (
          <p className="mt-2 text-sm sm:text-base text-[#5A6B82] dark:text-slate-400 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
