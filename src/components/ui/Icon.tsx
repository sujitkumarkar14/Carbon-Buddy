import type { HTMLAttributes } from 'react';

interface IconProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  filled?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeClass: Record<NonNullable<IconProps['size']>, string> = {
  sm: 'text-base',
  md: 'text-2xl',
  lg: 'text-4xl',
  xl: 'text-[120px]',
};

export const Icon = ({
  name,
  filled = false,
  size = 'md',
  className = '',
  ...props
}: IconProps) => (
  <span
    className={`material-symbols-outlined ${filled ? 'fill' : ''} ${sizeClass[size]} ${className}`}
    style={{ fontFamily: '"Material Symbols Outlined"' }}
    aria-hidden="true"
    {...props}
  >
    {name}
  </span>
);
