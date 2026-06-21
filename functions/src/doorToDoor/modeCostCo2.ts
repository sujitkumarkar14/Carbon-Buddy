import {
  cabCo2Kg,
  cabCostInr,
  cycleCo2Kg,
  cycleCostInr,
  ownCarCo2Kg,
  ownCarCostInr,
  poolingCo2Kg,
  poolingCostInr,
  transitCo2Kg,
  transitCostInr,
  twoWheelerCo2Kg,
  twoWheelerCostInr,
  walkCo2Kg,
  walkCostInr,
} from '../shared/doorToDoorEmissions';

const DRIVE_MODE_CO2: Record<string, (meters: number) => number> = {
  cab: cabCo2Kg,
  own_car: ownCarCo2Kg,
  pooling: poolingCo2Kg,
  two_wheeler: twoWheelerCo2Kg,
  cycle: () => cycleCo2Kg(),
  walk: () => walkCo2Kg(),
};

const DRIVE_MODE_COST: Record<string, (meters: number) => number> = {
  cab: cabCostInr,
  own_car: ownCarCostInr,
  pooling: poolingCostInr,
  two_wheeler: twoWheelerCostInr,
  cycle: () => cycleCostInr(),
  walk: () => walkCostInr(),
};

export const legTransitCo2Cost = (mode: string, meters: number): { co2: number; cost: number } => {
  if (mode === 'bus' || mode === 'transit') {
    return { co2: transitCo2Kg(meters), cost: transitCostInr(meters) };
  }
  if (mode === 'walk') return { co2: walkCo2Kg(), cost: walkCostInr() };
  return { co2: 0, cost: 0 };
};

export const singleModeCo2Cost = (
  routeMode: string,
  meters: number,
): { co2: number; cost: number } => {
  const co2Fn = DRIVE_MODE_CO2[routeMode];
  const costFn = DRIVE_MODE_COST[routeMode];
  if (!co2Fn || !costFn) return { co2: walkCo2Kg(), cost: walkCostInr() };
  return { co2: co2Fn(meters), cost: costFn(meters) };
};
