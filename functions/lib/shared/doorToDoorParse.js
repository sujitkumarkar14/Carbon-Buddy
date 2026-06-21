"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseGoogleSteps = exports.parseGoogleStepToLeg = exports.toEnglishLabel = exports.minutesFromDuration = exports.parseDurationSeconds = void 0;
const parseDurationSeconds = (duration) => {
    if (!duration)
        return 0;
    return Number.parseInt(duration.replace('s', ''), 10) || 0;
};
exports.parseDurationSeconds = parseDurationSeconds;
const minutesFromDuration = (duration) => Math.max(1, Math.round((0, exports.parseDurationSeconds)(duration) / 60));
exports.minutesFromDuration = minutesFromDuration;
const hasLocalScript = (value) => /[\u0900-\u097F\u0980-\u09FF\u0A80-\u0AFF\u0B80-\u0BFF]/.test(value);
/** Keep user-facing route text in English/Latin script only. */
const toEnglishLabel = (value, fallback) => {
    const trimmed = value?.trim() ?? '';
    if (!trimmed || hasLocalScript(trimmed))
        return fallback;
    return trimmed;
};
exports.toEnglishLabel = toEnglishLabel;
const transitLineLabel = (step) => {
    const short = step.transitDetails?.transitLine?.nameShort;
    const name = step.transitDetails?.transitLine?.name;
    const line = (0, exports.toEnglishLabel)(short, '') || (0, exports.toEnglishLabel)(name, '');
    return line || 'transit';
};
const walkTarget = (step, fallback) => {
    const stop = step.transitDetails?.departureStop?.name ?? step.transitDetails?.arrivalStop?.name;
    if (stop)
        return (0, exports.toEnglishLabel)(stop, fallback);
    const raw = step.navigationInstruction?.instructions ?? '';
    const cleaned = raw.replace(/^Walk to /i, '').trim();
    return (0, exports.toEnglishLabel)(cleaned, fallback);
};
const parseGoogleStepToLeg = (step, index, originLabel, destinationLabel) => {
    const mode = (step.travelMode ?? 'WALK').toUpperCase();
    const dist = step.distanceMeters ?? 0;
    const mins = (0, exports.minutesFromDuration)(step.staticDuration);
    const safeOrigin = (0, exports.toEnglishLabel)(originLabel, 'origin');
    const safeDestination = (0, exports.toEnglishLabel)(destinationLabel, 'destination');
    if (mode === 'TRANSIT') {
        const line = transitLineLabel(step);
        const headsign = (0, exports.toEnglishLabel)(step.transitDetails?.headsign, safeDestination);
        const from = (0, exports.toEnglishLabel)(step.transitDetails?.departureStop?.name, safeOrigin);
        const to = (0, exports.toEnglishLabel)(step.transitDetails?.arrivalStop?.name, safeDestination);
        const busNumber = (0, exports.toEnglishLabel)(step.transitDetails?.transitLine?.nameShort, '');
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
            agencyName: (0, exports.toEnglishLabel)(step.transitDetails?.transitLine?.agencies?.[0]?.name, ''),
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
exports.parseGoogleStepToLeg = parseGoogleStepToLeg;
const parseGoogleSteps = (steps, originLabel, destinationLabel) => steps.map((step, index) => (0, exports.parseGoogleStepToLeg)(step, index, originLabel, destinationLabel));
exports.parseGoogleSteps = parseGoogleSteps;
