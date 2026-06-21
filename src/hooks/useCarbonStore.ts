import { useEffect, useState } from 'react';
import { getCarbonState, subscribeCarbonState, type CarbonState } from '@/stores/carbonStore';

export const useCarbonStore = (): CarbonState => {
  const [state, setState] = useState<CarbonState>(getCarbonState());
  useEffect(() => subscribeCarbonState(setState), []);
  return state;
};
