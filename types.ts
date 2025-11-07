
export interface ShortenedUrl {
  id: string;
  originalUrl: string;
  shortUrl: string;
}

export interface GeminiUrlResponse {
  isValidUrl: boolean;
  shortSlug: string | null;
  errorMessage: string | null;
}
