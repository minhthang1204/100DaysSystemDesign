'use client'

import { useState } from 'react'
import { shortenUrl } from '@/lib/api'
import { ShortenResponse } from '@/lib/types'
import Link from 'next/link'

export default function ShortenForm() {
  const [url,    setUrl]    = useState('')
  const [result, setResult] = useState<ShortenResponse | null>(null)
  const [error,  setError]  = useState('')
  const [loading, setLoading] = useState(false)
  const [copied,  setCopied]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)

    try {
      const data = await shortenUrl(url.trim())
      setResult(data)
      // Lưu vào localStorage để dashboard hiển thị
      const stored = JSON.parse(localStorage.getItem('links') ?? '[]')
      stored.unshift({ ...data, originalUrl: url.trim(), createdAt: new Date().toISOString(), clickCount: 0 })
      localStorage.setItem('links', JSON.stringify(stored.slice(0, 50)))
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function copy() {
    if (!result) return
    navigator.clipboard.writeText(result.shortUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="https://your-very-long-url.com/..."
          required
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm
                     focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm
                     font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'Shortening…' : 'Shorten'}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="p-4 bg-white border border-gray-200 rounded-xl shadow-sm space-y-3">
          <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Short URL</p>
          <div className="flex items-center gap-2">
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-brand-600 font-semibold text-lg hover:underline break-all"
            >
              {result.shortUrl}
            </a>
            <button
              onClick={copy}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg
                         hover:bg-gray-50 transition-colors whitespace-nowrap"
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            <Link
              href={`/stats/${result.shortCode}`}
              className="text-sm text-gray-500 hover:text-brand-600 transition-colors"
            >
              View stats →
            </Link>
            <span className="text-gray-300">|</span>
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-500 hover:text-brand-600 transition-colors"
            >
              Test redirect →
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
