import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Modal } from '@/components/ui/Modal';

describe('Modal accessibility', () => {
  it('has no axe violations when open', async () => {
    const { container } = render(
      <Modal open title="Test dialog" onClose={() => undefined}>
        <p>Dialog body</p>
        <button type="button">Confirm</button>
      </Modal>,
    );
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    let open = true;
    const onClose = () => {
      open = false;
    };
    const { rerender } = render(
      <Modal open={open} title="Dismissible" onClose={onClose}>
        <button type="button">Inside</button>
      </Modal>,
    );
    await user.keyboard('{Escape}');
    rerender(
      <Modal open={open} title="Dismissible" onClose={onClose}>
        <button type="button">Inside</button>
      </Modal>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
