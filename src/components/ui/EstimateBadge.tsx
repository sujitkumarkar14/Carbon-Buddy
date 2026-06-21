const LABELS = {
  demo: 'Demo estimate',
  high: 'High confidence',
  medium: 'Medium confidence',
  directional: 'Directional estimate',
  'live-ready': 'Live-ready',
  live: 'Live Google route',
  fallback: 'Fallback estimate',
} as const;

type EstimateKind = keyof typeof LABELS;

const KIND_STYLES: Record<EstimateKind, string> = {
  demo: 'bg-surface-variant text-on-surface-variant',
  high: 'bg-confidence-high/15 text-confidence-high',
  medium: 'bg-confidence-estimate/15 text-confidence-estimate',
  directional: 'bg-confidence-estimate/15 text-confidence-estimate',
  'live-ready': 'bg-primary/10 text-primary',
  live: 'bg-confidence-high/15 text-confidence-high',
  fallback: 'bg-confidence-estimate/15 text-confidence-estimate',
};

interface EstimateBadgeProps {
  kind: EstimateKind;
}

export const EstimateBadge = ({ kind }: EstimateBadgeProps) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-body-sm font-medium ${KIND_STYLES[kind]}`}
  >
    <span
      className={`h-2 w-2 rounded-full ${
        kind === 'high' || kind === 'live'
          ? 'bg-confidence-high'
          : kind === 'fallback' || kind === 'demo' || kind === 'directional' || kind === 'medium'
            ? 'bg-confidence-estimate'
            : 'bg-primary'
      }`}
      aria-hidden="true"
    />
    {LABELS[kind]}
  </span>
);
