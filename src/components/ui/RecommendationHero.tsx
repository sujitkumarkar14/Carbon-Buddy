import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { EstimateBadge } from '@/components/ui/EstimateBadge';

interface RecommendationHeroProps {
  recommendation: string;
  why: string;
  numbers?: string[];
  alternatives?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  confidence?: 'demo' | 'high' | 'medium' | 'directional' | 'live-ready';
  greeting?: string;
  subtitle?: string;
}

export const RecommendationHero = ({
  recommendation,
  why,
  numbers = [],
  alternatives,
  actionLabel,
  actionTo,
  onAction,
  confidence,
  greeting,
  subtitle,
}: RecommendationHeroProps) => (
  <section
    className="relative overflow-hidden rounded-2xl bg-hero p-6 text-white md:p-8"
    aria-label="Recommendation"
  >
    <div className="hero-gradient absolute inset-0" aria-hidden="true" />
    <div className="relative z-10">
      {greeting ? (
        <h1 className="font-display text-headline-lg-mobile font-semibold md:text-headline-lg">
          {greeting}
        </h1>
      ) : null}
      {subtitle ? <p className="mt-1 max-w-2xl text-body-md text-white/70">{subtitle}</p> : null}
      <div className="mt-6 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
        {confidence ? (
          <div className="mb-3 [&_span]:border [&_span]:border-white/25 [&_span]:bg-white/20 [&_span]:text-white [&_span_.rounded-full]:bg-white">
            <EstimateBadge kind={confidence} />
          </div>
        ) : null}
        <p className="font-display text-title-md font-semibold text-white">{recommendation}</p>
        <p className="mt-2 text-body-sm text-white/70">
          <span className="font-medium text-white/90">Why: </span>
          {why}
        </p>
        {numbers.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-4 text-body-sm text-white/80">
            {numbers.map((line) => (
              <li key={line} className="font-mono text-sm">
                {line}
              </li>
            ))}
          </ul>
        ) : null}
        {alternatives ? (
          <p className="mt-2 text-body-sm text-white/60">
            <span className="font-medium text-white/80">Alternatives: </span>
            {alternatives}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-3">
          {actionLabel && actionTo ? (
            <Link to={actionTo}>
              <Button size="sm" className="bg-hero-accent text-hero hover:bg-hero-accent/90">
                {actionLabel}
              </Button>
            </Link>
          ) : null}
          {actionLabel && onAction ? (
            <Button
              size="sm"
              onClick={onAction}
              className="bg-hero-accent text-hero hover:bg-hero-accent/90"
            >
              {actionLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  </section>
);
