import { describe, expect, it } from 'vitest';
import { safeText } from '@/lib/security/safeRender';

describe('safeRender', () => {
  it('strips angle brackets from user-facing strings', () => {
    expect(safeText('Hello <script>alert(1)</script>')).toBe('Hello scriptalert(1)/script');
  });

  it('leaves normal text unchanged', () => {
    expect(safeText('Carbon Autopilot')).toBe('Carbon Autopilot');
  });
});
