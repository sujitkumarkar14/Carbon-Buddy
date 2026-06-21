declare namespace google.maps {
  interface LatLngLiteral {
    lat: number;
    lng: number;
  }
  interface MapOptions {
    center?: LatLngLiteral;
    zoom?: number;
    disableDefaultUI?: boolean;
  }
  interface MapMouseEvent {
    latLng?: { lat(): number; lng(): number };
  }
  interface MarkerOptions {
    position?: LatLngLiteral;
    map?: Map;
    draggable?: boolean;
    title?: string;
    label?: string;
  }
  interface CircleOptions {
    map?: Map;
    center?: LatLngLiteral;
    radius?: number;
    fillColor?: string;
    fillOpacity?: number;
    strokeOpacity?: number;
  }
  interface PolylineOptions {
    path?: LatLngLiteral[];
    map?: Map;
    strokeColor?: string;
    strokeWeight?: number;
  }
  interface MapsEventListener {
    remove(): void;
  }
  class Map {
    constructor(el: HTMLElement, opts: MapOptions);
    setCenter(center: LatLngLiteral): void;
    setZoom(zoom: number): void;
    addListener(eventName: string, handler: (event: MapMouseEvent) => void): MapsEventListener;
  }
  class Marker {
    constructor(opts: MarkerOptions);
    setPosition(position: LatLngLiteral): void;
    setMap(map: Map | null): void;
    getPosition(): { lat(): number; lng(): number } | undefined;
    addListener(eventName: string, handler: () => void): MapsEventListener;
  }
  class Circle {
    constructor(opts: CircleOptions);
    setMap(map: Map | null): void;
    setCenter(center: LatLngLiteral): void;
    setRadius(radius: number): void;
  }
  class Polyline {
    constructor(opts: PolylineOptions);
    setMap(map: Map | null): void;
    setPath(path: LatLngLiteral[]): void;
  }
  namespace event {
    function removeListener(listener: MapsEventListener): void;
    function trigger(instance: Map, eventName: string): void;
  }
  namespace geometry {
    namespace encoding {
      function decodePath(encoded: string): LatLngLiteral[];
    }
  }
  function importLibrary(name: string): Promise<unknown>;
}

interface Window {
  google?: { maps: typeof google.maps };
}
