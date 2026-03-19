'use client'

import { useEffect, useState } from 'react'
import { getStats } from '@/lib/api'
import { UrlStats } from '@/lib/types'
import LinkCard from '@/components/LinkCard'
import Link from 'next/link'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

type StoredLink = UrlStats & { shortUrl: string }

export default function DashboardPage() {
  const [links,   setLinks]   = useState<StoredLink[]>([])
  const [loading, setLoading] = useState(true)
  const [query,   setQuery]   = useState('')

  useEffect(() => {
    async function load() {
      const stored: StoredLink[] = JSON.parse(localStorage.getItem('links') ?? '[]')
      if (stored.length === 0) { setLoading(false); return }

      // Refresh click count từ BE cho từng link
      const refreshed = await Promise.all(
        stored.map(async item => {
          try {
            const stats = await getStats(item.shortCode)
            return { ...item, clickCount: stats.clickCount }
          } catch {
            return item
          }
        })
      )
      setLinks(refreshed)
      setLoading(false)
    }
    load()
  }, [])

  function clearAll() {
    if (!confirm('Xoá tất cả link khỏi dashboard?')) return
    localStorage.removeItem('links')
    setLinks([])
  }

  const filtered = links.filter(l =>
    l.shortUrl.includes(query) || l.originalUrl.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-sm text-gray-400 mt-0.5">{links.length} links created</p>
        </div>
        {links.length > 0 && (
          <button
            onClick={clearAll}
            className="text-sm text-red-400 hover:text-red-600 transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Search */}
      {links.length > 0 && (
        <input
          type="text"
          placeholder="Search links…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm
                     focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
        />
      )}

      {/* Content */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : links.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <p className="text-gray-400">No links yet.</p>
          <Link
            href="/"
            className="inline-block px-4 py-2 bg-brand-600 text-white text-sm rounded-lg hover:bg-brand-700"
          >
            Create your first link
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center py-8 text-gray-400">No results for "{query}"</p>
      ) : (
        <div className="space-y-3">
          {filtered.map(item => (
            <LinkCard key={item.shortCode} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}
