export interface GoogleRouteStep {
  travelMode?: string;
  distanceMeters?: number;
  staticDuration?: string;
  navigationInstruction?: { instructions?: string };
  transitDetails?: {
    headsign?: string;
    transitLine?: { nameShort?: string; name?: string; agencies?: Array<{ name?: string }> };
    departureStop?: { name?: string };
    arrivalStop?: { name?: string };
    localizedValues?: {
      departureTime?: { time?: { text?: string } };
      arrivalTime?: { time?: { text?: string } };
    };
  };
}

export interface ParsedRouteLeg {
  id: string;
  mode: string;
  fromName: string;
  toName: string;
  distanceMeters: number;
  durationMinutes: number;
  instruction: string;
  transitLine?: string;
  busNumber?: string;
  headsign?: string;
  agencyName?: string;
  departureTime?: string;
  arrivalTime?: string;
}

export const parseDurationSeconds = (duration?: string): number => {
  if (!duration) return 0;
  return Number.parseInt(duration.replace('s', ''), 10) || 0;
};

export const minutesFromDuration = (duration?: string): number =>
  Math.max(1, Math.round(parseDurationSeconds(duration) / 60));

const hasLocalScript = (value: string): boolean =>
  /[\u0900-\u097F\u0980-\u09FF\u0A80-\u0AFF\u0B80-\u0BFF]/.test(value);

/** Keep user-facing route text in English/Latin script only. */
export const toEnglishLabel = (value: string | undefined, fallback: string): string => {
  const trimmed = value?.trim() ?? '';
  if (!trimmed || hasLocalScript(trimmed)) return fallback;
  return trimmed;
};

const transitLineLabel = (step: GoogleRouteStep): string => {
  const short = step.transitDetails?.transitLine?.nameShort;
  const name = step.transitDetails?.transitLine?.name;
  const line = toEnglishLabel(short, '') || toEnglishLabel(name, '');
  return line || 'transit';
};

const walkTarget = (step: GoogleRouteStep, fallback: string): string => {
  const stop = step.transitDetails?.departureStop?.name ?? step.transitDetails?.arrivalStop?.name;
  if (stop) return toEnglishLabel(stop, fallback);
  const raw = step.navigationInstruction?.instructions ?? '';
  const cleaned = raw.replace(/^Walk to /i, '').trim();
  return toEnglishLabel(cleaned, fallback);
};

export const parseGoogleStepToLeg = (
  step: GoogleRouteStep,
  index: number,
  originLabel: string,
  destinationLabel: string,
): ParsedRouteLeg => {
  const mode = (step.travelMode ?? 'WALK').toUpperCase();
  const dist = step.distanceMeters ?? 0;
  const mins = minutesFromDuration(step.staticDuration);
  const safeOrigin = toEnglishLabel(originLabel, 'origin');
  const safeDestination = toEnglishLabel(destinationLabel, 'destination');

  if (mode === 'TRANSIT') {
    const line = transitLineLabel(step);
    const headsign = toEnglishLabel(step.transitDetails?.headsign, safeDestination);
    const from = toEnglishLabel(step.transitDetails?.departureStop?.name, safeOrigin);
    const to = toEnglishLabel(step.transitDetails?.arrivalStop?.name, safeDestination);
    const busNumber = toEnglishLabel(step.transitDetails?.transitLine?.nameShort, '');
    return {
      id: `leg-${index}`,
      mode: 'bus',
      fromName: from,
      toName: to,
      distanceMeters: dist,
      durationMinutes: mins,
      instruction: `Take ${line} toward ${headsign}`,
      transitLine: line,
      busNumber: busNumber || undefined,
      headsign,
      agencyName: toEnglishLabel(step.transitDetails?.transitLine?.agencies?.[0]?.name, ''),
      departureTime: step.transitDetails?.localizedValues?.departureTime?.time?.text,
      arrivalTime: step.transitDetails?.localizedValues?.arrivalTime?.time?.text,
    };
  }

  const to = walkTarget(step, safeDestination);
  return {
    id: `leg-${index}`,
    mode: 'walk',
    fromName: safeOrigin,
    toName: to,
    distanceMeters: dist,
    durationMinutes: mins,
    instruction: dist > 0 ? `Walk ${dist} m to ${to}` : `Walk to ${to}`,
  };
};

export const parseGoogleSteps = (
  steps: GoogleRouteStep[],
  originLabel: string,
  destinationLabel: string,
): ParsedRouteLeg[] =>
  steps.map((step, index) => parseGoogleStepToLeg(step, index, originLabel, destinationLabel));
