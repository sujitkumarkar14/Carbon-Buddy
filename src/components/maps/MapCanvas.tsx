interface MapCanvasProps {
  mapRef: React.RefObject<HTMLDivElement | null>;
  hidden: boolean;
}

export const MapCanvas = ({ mapRef, hidden }: MapCanvasProps) =>
  hidden ? null : <div ref={mapRef} className="h-72 w-full rounded-lg bg-surface-container" />;
