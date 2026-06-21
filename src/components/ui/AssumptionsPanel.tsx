interface AssumptionsPanelProps {
  items: string[];
  title?: string;
}

export const AssumptionsPanel = ({
  items,
  title = 'How we estimate this',
}: AssumptionsPanelProps) => (
  <details className="surface-card p-4 text-body-sm">
    <summary className="cursor-pointer font-medium text-muted-foreground">{title}</summary>
    <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </details>
);
