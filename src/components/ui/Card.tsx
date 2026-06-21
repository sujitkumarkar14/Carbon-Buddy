import type { ReactNode } from 'react';

interface CardProps {
  title: string;
  children: ReactNode;
  badge?: string;
  ariaLabel?: string;
  className?: string;
}

export const Card = ({ title, children, badge, ariaLabel, className = '' }: CardProps) => (
  <section aria-label={ariaLabel ?? title} className={`surface-card p-5 md:p-6 ${className}`}>
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="font-sans text-title-md font-semibold text-foreground">{title}</h2>
      {badge ? (
        <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-body-sm font-medium text-accent">
          {badge}
        </span>
      ) : null}
    </div>
    {children}
  </section>
);
