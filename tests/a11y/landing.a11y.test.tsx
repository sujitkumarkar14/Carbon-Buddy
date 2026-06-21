import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from '@/features/landing/LandingPage';

describe('accessibility smoke', () => {
  it('landing page has no axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
