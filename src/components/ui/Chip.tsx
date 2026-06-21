import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  children: ReactNode;
}

export const Chip = ({ selected = false, children, className = '', ...props }: ChipProps) => (
  <button
    type="button"
    className={`rounded-xl px-4 py-2 text-body-sm font-medium transition-colors ${
      selected
        ? 'bg-primary text-primary-foreground'
        : 'border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
    } ${className}`}
    {...props}
  >
    {children}
  </button>
);
