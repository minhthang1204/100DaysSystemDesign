'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { getStats } from '@/lib/api'
import { UrlStats } from '@/lib/types'
import StatsCard from '@/components/StatsCard'
import Link from 'next/link'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

export default function StatsPage() {
  const { code } = useParams<{ code: string }>()
  const [stats,   setStats]   = useState<UrlStats | null>(null)
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!code) return
    getStats(code)
      .then(setStats)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [code])

  const shortUrl = `${API_BASE}/${code}`

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700 transition-colors"
      >
        ← Back to dashboard
      </Link>

      <h2 className="text-2xl font-bold text-gray-900">Link Stats</h2>

      {loading && (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      {stats && (
        <>
          <StatsCard stats={stats} shortUrl={shortUrl} />

          {/* Test redirect button */}
          <div className="flex gap-3">
            <a
              href={shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-center px-4 py-2.5 bg-brand-600 hover:bg-brand-700
                         text-white text-sm font-medium rounded-lg transition-colors"
            >
              Test redirect ↗
            </a>
            <button
              onClick={() => getStats(code).then(setStats)}
              className="px-4 py-2.5 border border-gray-200 hover:bg-gray-50
                         text-sm rounded-lg transition-colors"
            >
              Refresh
            </button>
          </div>
        </>
      )}
    </div>
  )
}
