interface Co2Props {
  /** Include trailing "e" for CO₂e (carbon dioxide equivalent). */
  e?: boolean;
  className?: string;
}

/** Renders CO₂ / CO₂e with proper subscript typography. */
export const Co2 = ({ e = false, className }: Co2Props) => (
  <span className={className}>
    CO<sub>2</sub>
    {e ? 'e' : null}
  </span>
);
