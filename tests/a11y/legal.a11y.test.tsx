import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { PrivacyPage } from '@/features/legal/PrivacyPage';
import { TermsPage } from '@/features/legal/TermsPage';
import { DataPrivacyPage } from '@/features/legal/DataPrivacyPage';

describe('legal pages accessibility', () => {
  it('privacy page renders without axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <PrivacyPage />
      </MemoryRouter>,
    );
    expect(container.textContent).toContain('Privacy Policy');
    expect(container.textContent).toContain('high-accuracy browser location');
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('terms page renders', () => {
    const { container } = render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );
    expect(container.textContent).toContain('Terms of Service');
  });

  it('data privacy page renders', () => {
    const { container } = render(
      <MemoryRouter>
        <DataPrivacyPage />
      </MemoryRouter>,
    );
    expect(container.textContent).toContain('Data Privacy Guidelines');
  });
});
