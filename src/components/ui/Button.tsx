import React from 'react';
import { Loader2 } from 'lucide-react';
import { ButtonSize, ButtonVariant, getButtonClasses } from './tokens';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  leadingIcon,
  trailingIcon,
  disabled,
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  const classes = `${getButtonClasses(variant, size, fullWidth)} ${className}`.trim();

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={classes}
      {...rest}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leadingIcon && <span className="shrink-0 flex items-center" aria-hidden="true">{leadingIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && trailingIcon && (
        <span className="shrink-0 flex items-center" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </button>
  );
};

export interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

export const ButtonLink: React.FC<ButtonLinkProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  className = '',
  children,
  ...rest
}) => {
  const classes = `${getButtonClasses(variant, size, fullWidth)} ${className}`.trim();

  return (
    <a className={classes} {...rest}>
      {leadingIcon && (
        <span className="shrink-0 flex items-center" aria-hidden="true">
          {leadingIcon}
        </span>
      )}
      <span>{children}</span>
      {trailingIcon && (
        <span className="shrink-0 flex items-center" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </a>
  );
};
