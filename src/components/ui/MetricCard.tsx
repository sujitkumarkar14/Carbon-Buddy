import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';

interface MetricCardProps {
  label: string;
  value?: string | number;
  unit?: string;
  confidence?: 'high' | 'estimate' | 'low';
  progress?: number;
  accent?: boolean;
  icon?: string;
  footer?: ReactNode;
  variant?: 'default' | 'cta';
  ctaTitle?: string;
  ctaDescription?: string;
  ctaAction?: ReactNode;
}

const confidenceColor = {
  high: 'bg-confidence-high',
  estimate: 'bg-confidence-estimate',
  low: 'bg-confidence-low',
} as const;

export const MetricCard = ({
  label,
  value,
  unit,
  confidence,
  progress,
  accent = false,
  icon,
  footer,
  variant = 'default',
  ctaTitle,
  ctaDescription,
  ctaAction,
}: MetricCardProps) => {
  if (variant === 'cta') {
    return (
      <div className="surface-card flex flex-col justify-between border-primary/20 bg-primary p-6 text-primary-foreground">
        <div>
          <span className="mb-2 block text-body-sm font-medium text-primary-foreground/80">
            {label}
          </span>
          {ctaTitle ? (
            <h3 className="font-display text-title-md font-semibold">{ctaTitle}</h3>
          ) : null}
          {ctaDescription ? <p className="mt-1 text-body-sm opacity-90">{ctaDescription}</p> : null}
        </div>
        {ctaAction ? <div className="mt-4">{ctaAction}</div> : null}
      </div>
    );
  }

  return (
    <div className="surface-card flex flex-col p-5 md:p-6">
      <span className="mb-3 text-body-sm font-medium text-muted-foreground">{label}</span>
      {icon ? (
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon name={icon} size="sm" />
        </div>
      ) : null}
      <div className="mb-2 flex items-baseline gap-1.5">
        <span
          className={`font-display text-2xl font-semibold ${accent ? 'text-hero-accent' : 'text-foreground'}`}
        >
          {value}
        </span>
        {unit ? <span className="font-mono text-body-sm text-muted-foreground">{unit}</span> : null}
      </div>
      {progress !== undefined ? (
        <div className="mt-auto mb-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full ${confidence ? confidenceColor[confidence] : 'bg-primary'}`}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      ) : null}
      <div className="mt-auto flex items-center justify-between">
        {footer ? <span className="text-body-sm text-muted-foreground">{footer}</span> : <span />}
        {confidence ? (
          <div
            className={`h-2 w-2 rounded-full ${confidenceColor[confidence]}`}
            title={`Confidence: ${confidence}`}
          />
        ) : null}
      </div>
    </div>
  );
};
