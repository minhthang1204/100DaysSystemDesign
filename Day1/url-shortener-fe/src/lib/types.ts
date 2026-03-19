export interface ShortenResponse {
  shortUrl:  string
  shortCode: string
}

export interface UrlStats {
  shortCode:   string
  originalUrl: string
  createdAt:   string
  clickCount:  number
}

export interface ApiError {
  error: string
}
