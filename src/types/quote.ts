export type QuoteCoords = {lat: number; lng: number};

export type QuoteTab = "regular" | "priority" | "pooling";

export interface QuoteVariant {
  variantId: string;
  maxLoadKg: number;
  regularPrice: number | null;
  priorityPrice: number | null;
  poolingPrice: number | null;
}

export interface QuoteVehicle {
  vehicleTypeId: string;
  key: string;
  name: string;
  imageUrl: string;
  variants: QuoteVariant[];
}

export interface PublicQuoteResponse {
  distanceKm: number;
  bookingTypes: Record<QuoteTab, boolean>;
  vehicles: QuoteVehicle[];
}

export interface PublicQuoteRequest {
  // The server checks the pickup area from the coordinates alone.
  pickUp: {coords: QuoteCoords};
  dropOff: {coords: QuoteCoords};
  recaptchaToken: string;
}

