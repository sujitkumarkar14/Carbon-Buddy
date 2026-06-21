import { config } from '@/lib/config/config';

let loadPromise: Promise<void> | null = null;

const mapsCoreReady = (): boolean => Boolean(window.google?.maps?.importLibrary);

const waitForImportLibrary = (timeoutMs = 15000): Promise<void> =>
  new Promise((resolve, reject) => {
    if (mapsCoreReady()) {
      resolve();
      return;
    }
    const started = Date.now();
    const tick = (): void => {
      if (mapsCoreReady()) {
        resolve();
        return;
      }
      if (Date.now() - started > timeoutMs) {
        reject(new Error('Google Maps timed out while loading.'));
        return;
      }
      window.setTimeout(tick, 50);
    };
    tick();
  });

const loadLibraries = async (): Promise<void> => {
  await waitForImportLibrary();
  await google.maps.importLibrary('maps');
  await google.maps.importLibrary('geometry');
};

const injectMapsScript = (): Promise<void> =>
  new Promise((resolve, reject) => {
    if (!config.googleMapsApiKey) {
      resolve();
      return;
    }

    const finish = (): void => {
      void loadLibraries().then(resolve).catch(reject);
    };

    if (mapsCoreReady()) {
      finish();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-maps-loader]');
    if (existing) {
      existing.addEventListener('load', finish, { once: true });
      existing.addEventListener('error', () => reject(new Error('Maps script failed to load.')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${config.googleMapsApiKey}&loading=async`;
    script.async = true;
    script.defer = true;
    script.dataset.mapsLoader = 'true';
    script.onload = finish;
    script.onerror = () => {
      reject(new Error('Maps script blocked — check CSP and API key referrer restrictions.'));
    };
    document.head.appendChild(script);
  });

export const loadGoogleMaps = (): Promise<void> => {
  if (!config.googleMapsApiKey) return Promise.resolve();
  if (mapsCoreReady()) return loadLibraries();
  loadPromise ??= injectMapsScript().finally(() => {
    if (!mapsCoreReady()) loadPromise = null;
  });
  return loadPromise;
};

export const mapsLibrariesReady = (): boolean => mapsCoreReady();
