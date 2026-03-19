import { ShortenResponse, UrlStats } from './types'

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data?.error ?? `Request failed: ${res.status}`)
  }

  return data as T
}

// ── Shorten ───────────────────────────────────────────────────────────────────
export async function shortenUrl(url: string): Promise<ShortenResponse> {
  return request<ShortenResponse>('/shorten', {
    method: 'POST',
    body: JSON.stringify({ url }),
  })
}

// ── Stats ─────────────────────────────────────────────────────────────────────
export async function getStats(code: string): Promise<UrlStats> {
  return request<UrlStats>(`/${code}/stats`)
}

// ── Health ────────────────────────────────────────────────────────────────────
export async function getHealth(): Promise<{ status: string; version: string }> {
  return request('/health')
}

export const beName = process.env.NEXT_PUBLIC_BE_NAME ?? 'Backend'
