import type { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
}

export const Input = ({ label, id, error, hint, icon, className = '', ...props }: InputProps) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="text-body-sm font-medium text-muted-foreground">
      {label}
    </label>
    <div className="relative">
      {icon ? (
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
      ) : null}
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-body-md text-foreground transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none ${icon ? 'pl-10' : ''} ${className}`}
        {...props}
      />
    </div>
    {hint && !error ? (
      <p id={`${id}-hint`} className="text-body-sm text-muted-foreground">
        {hint}
      </p>
    ) : null}
    {error ? (
      <p id={`${id}-error`} role="alert" className="text-body-sm text-destructive">
        {error}
      </p>
    ) : null}
  </div>
);
