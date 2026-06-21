import type { SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  id: string;
  options: Array<{ value: string; label: string }>;
}

export const Select = ({ label, id, options, ...props }: SelectProps) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="text-body-sm font-medium text-muted-foreground">
      {label}
    </label>
    <select
      id={id}
      className="w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-body-md text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
      {...props}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);
