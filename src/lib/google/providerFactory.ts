import { config } from '@/lib/config/config';
import { liveAqiProvider } from './adapters/liveAqi';
import { livePlacesProvider } from './adapters/livePlaces';
import { liveRoutesProvider } from './adapters/liveRoutes';
import { mockAQIProvider } from './mocks/mockAqi';
import { mockPlacesProvider, mockRoutesProvider } from './mocks/mockRoutes';
import { mockWeatherProvider } from './mocks/mockWeather';
import { createOpenMeteoProvider } from './openMeteoAdapter';
import { liveDoorToDoorProvider } from './adapters/liveDoorToDoor';
import { mockDoorToDoorProvider } from './mocks/mockDoorToDoorProvider';
import type {
  AirQualityProvider,
  DoorToDoorProvider,
  PlacesProvider,
  RoutesProvider,
  WeatherProvider,
} from './types/providers';

const shouldUseLiveGoogle = (): boolean =>
  config.isFirebaseConfigured() && !config.useMockProviders;

export const getWeatherProvider = (): WeatherProvider =>
  config.useMockProviders ? mockWeatherProvider : createOpenMeteoProvider();

export const getAirQualityProvider = (): AirQualityProvider =>
  shouldUseLiveGoogle() ? liveAqiProvider : mockAQIProvider;

export const getRoutesProvider = (): RoutesProvider =>
  shouldUseLiveGoogle() ? liveRoutesProvider : mockRoutesProvider;

export const getPlacesProvider = (): PlacesProvider =>
  shouldUseLiveGoogle() ? livePlacesProvider : mockPlacesProvider;

export const getDoorToDoorProvider = (): DoorToDoorProvider =>
  shouldUseLiveGoogle() ? liveDoorToDoorProvider : mockDoorToDoorProvider;

export const isDemoMode = (): boolean => !shouldUseLiveGoogle();
