import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';

interface EmptyStateProps {
  message: string;
  children?: ReactNode;
}

export const EmptyState = ({ message, children }: EmptyStateProps) => (
  <div className="surface-card mx-auto max-w-lg space-y-4 border-dashed p-8 text-center">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
      <Icon name="eco" size="sm" />
    </div>
    <p className="text-body-md text-muted-foreground">{message}</p>
    {children ? <div className="flex flex-wrap justify-center gap-3">{children}</div> : null}
  </div>
);
