export const metersToKm = (meters: number): number => Math.round((meters / 1000) * 100) / 100;

export const cabCostInr = (meters: number): number => Math.round(metersToKm(meters) * 18);
export const cabCo2Kg = (meters: number): number => Math.round(metersToKm(meters) * 0.21 * 1000) / 1000;
export const ownCarCostInr = (meters: number): number => Math.round(metersToKm(meters) * 12);
export const ownCarCo2Kg = (meters: number): number => Math.round(metersToKm(meters) * 0.192 * 1000) / 1000;
export const poolingCostInr = (meters: number): number => Math.round(cabCostInr(meters) / 2);
export const poolingCo2Kg = (meters: number): number => Math.round((cabCo2Kg(meters) / 2) * 1000) / 1000;
export const transitCo2Kg = (meters: number): number => Math.round(meters * 0.000068 * 1000) / 1000;
export const transitCostInr = (meters: number): number => Math.max(10, Math.round(metersToKm(meters) * 4));
export const twoWheelerCo2Kg = (meters: number): number => Math.round(metersToKm(meters) * 0.08 * 1000) / 1000;
export const twoWheelerCostInr = (meters: number): number => Math.round(metersToKm(meters) * 8);
export const cycleCo2Kg = (): number => 0;
export const cycleCostInr = (): number => 0;
export const walkCo2Kg = (): number => 0;
export const walkCostInr = (): number => 0;
