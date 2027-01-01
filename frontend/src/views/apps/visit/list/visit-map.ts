import type { VisitDetailData, VisitMapData } from '@/hooks/queries/useVisits';

export const GOOGLE_MAPS_URL = 'https://www.google.com/maps';
const MAP_COORDINATE_PRECISION = 6;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const normalizeCoordinate = (value: number) => Number(value.toFixed(MAP_COORDINATE_PRECISION));

const parseCoordinatePair = (value: string) => {
  const match = value.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!match) return null;
  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (
    Number.isNaN(latitude) ||
    Number.isNaN(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  )
    return null;
  return { latitude: normalizeCoordinate(latitude), longitude: normalizeCoordinate(longitude) };
};

const buildCoordinateText = (latitude: number, longitude: number) =>
  `${normalizeCoordinate(latitude)}, ${normalizeCoordinate(longitude)}`;

export const buildGoogleMapsUrl = (latitude: number, longitude: number) =>
  `${GOOGLE_MAPS_URL}?q=${latitude},${longitude}`;

export const buildGoogleMapsEmbedUrl = (mapData?: VisitMapData | null) => {
  if (!mapData) return null;
  const query =
    mapData.coordinates?.trim() ||
    (mapData.latitude !== null &&
    mapData.latitude !== undefined &&
    mapData.longitude !== null &&
    mapData.longitude !== undefined
      ? buildCoordinateText(mapData.latitude, mapData.longitude)
      : '') ||
    mapData.placeLabel?.trim() ||
    '';
  if (!query) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&hl=th&output=embed`;
};

const extractCoordinatesFromMapInput = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const directCoordinates = parseCoordinatePair(trimmed);
  if (directCoordinates) return directCoordinates;
  const patternMatches = [
    trimmed.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/),
    trimmed.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/),
    trimmed.match(/[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/),
  ];
  for (const match of patternMatches) {
    if (!match) continue;
    const coordinates = parseCoordinatePair(`${match[1]},${match[2]}`);
    if (coordinates) return coordinates;
  }
  try {
    const url = new URL(trimmed);
    const mapQuery = url.searchParams.get('q') || url.searchParams.get('query') || url.searchParams.get('ll');
    if (mapQuery) {
      const coordinates = parseCoordinatePair(mapQuery);
      if (coordinates) return coordinates;
    }
  } catch {
    return null;
  }
  return null;
};

export const getVisitDetailData = (value: VisitDetailData | null | undefined) =>
  isRecord(value)
    ? (value as VisitDetailData & Record<string, unknown>)
    : ({} as VisitDetailData & Record<string, unknown>);

export const getVisitMapData = (
  visitDetail?: VisitDetailData | null,
  visitMap?: string | null,
): VisitMapData | null => {
  const detail = getVisitDetailData(visitDetail);
  const rawMapData = detail.mapData;
  const mapData = isRecord(rawMapData) ? (rawMapData as VisitMapData) : null;
  const fallbackCoordinates = visitMap ? extractCoordinatesFromMapInput(visitMap) : null;
  const latitude = mapData?.latitude ?? fallbackCoordinates?.latitude ?? null;
  const longitude = mapData?.longitude ?? fallbackCoordinates?.longitude ?? null;
  const googleMapsUrl =
    mapData?.googleMapsUrl ??
    visitMap ??
    (latitude !== null && longitude !== null ? buildGoogleMapsUrl(latitude, longitude) : null);
  const coordinates =
    mapData?.coordinates ?? (latitude !== null && longitude !== null ? buildCoordinateText(latitude, longitude) : null);
  if (!googleMapsUrl && !coordinates && !mapData?.placeLabel && !mapData?.landmark && !mapData?.travelNote) return null;
  return {
    mapSource: 'google-maps',
    googleMapsUrl,
    latitude,
    longitude,
    coordinates,
    placeLabel: mapData?.placeLabel ?? null,
    landmark: mapData?.landmark ?? null,
    travelNote: mapData?.travelNote ?? null,
  };
};

export const buildVisitMapPayload = (mapInput: string, placeLabel: string, landmark: string, travelNote: string) => {
  const trimmed = mapInput.trim();
  if (!trimmed) return null;
  const coordinates = extractCoordinatesFromMapInput(trimmed);
  const isUrl = /^https?:\/\//i.test(trimmed);
  if (!coordinates && !isUrl) return null;
  const latitude = coordinates?.latitude ?? null;
  const longitude = coordinates?.longitude ?? null;
  const googleMapsUrl = isUrl
    ? trimmed
    : latitude !== null && longitude !== null
      ? buildGoogleMapsUrl(latitude, longitude)
      : trimmed;
  return {
    visitMap: googleMapsUrl,
    mapData: {
      mapSource: 'google-maps',
      googleMapsUrl,
      latitude,
      longitude,
      coordinates: latitude !== null && longitude !== null ? buildCoordinateText(latitude, longitude) : null,
      placeLabel: placeLabel.trim() || null,
      landmark: landmark.trim() || null,
      travelNote: travelNote.trim() || null,
    } satisfies VisitMapData,
  };
};

export const getVisitMapUrl = (mapData: VisitMapData) => {
  if (mapData.googleMapsUrl != null) return mapData.googleMapsUrl;
  if (mapData.latitude == null || mapData.longitude == null) return null;
  return buildGoogleMapsUrl(mapData.latitude, mapData.longitude);
};
