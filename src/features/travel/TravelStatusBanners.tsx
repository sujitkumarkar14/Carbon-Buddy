import { fallbackUserMessage } from '@/lib/google/doorToDoor/markFallback';

interface TravelStatusBannersProps {
  demo: boolean;
  usingFallback: boolean;
  usingLive: boolean;
}

export const TravelStatusBanners = ({
  demo,
  usingFallback,
  usingLive,
}: TravelStatusBannersProps) => (
  <>
    {usingFallback && !demo ? (
      <p className="text-body-sm text-confidence-estimate" role="status">
        {fallbackUserMessage}
      </p>
    ) : null}
    {demo ? (
      <p className="text-body-sm text-confidence-estimate" role="status">
        Sample route data for this comparison.
      </p>
    ) : null}
    {usingLive ? (
      <p className="text-body-sm text-confidence-high" role="status">
        Live route data loaded for this comparison.
      </p>
    ) : null}
  </>
);
