import { describe, expect, it } from 'vitest';
import {
  addActionRecord,
  defaultProfile,
  getCarbonState,
  setActionRecords,
  setCarbonProfile,
  setPreferenceWeights,
  setRankedActions,
  subscribeCarbonState,
} from '@/stores/carbonStore';

describe('carbonStore', () => {
  it('notifies subscribers when profile and actions change', () => {
    const seen: string[] = [];
    const unsubscribe = subscribeCarbonState((state) => {
      seen.push(state.profile?.city ?? 'none');
    });
    setCarbonProfile(defaultProfile());
    setRankedActions([], []);
    unsubscribe();
    expect(seen[0]).toBeDefined();
    expect(seen.at(-1)).toBe('Delhi');
  });

  it('persists preference weights and action records in memory state', () => {
    setPreferenceWeights({
      cycling: 8,
      walking: 7,
      publicTransit: 9,
      costSensitivity: 6,
      timeSensitivity: 4,
    });
    addActionRecord({
      actionId: 'action-1',
      status: 'accepted',
      timestamp: new Date().toISOString(),
    });
    setActionRecords([]);
    expect(getCarbonState().preferenceWeights.publicTransit).toBe(9);
    expect(getCarbonState().actionRecords).toEqual([]);
  });
});
