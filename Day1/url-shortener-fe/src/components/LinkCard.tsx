'use client'

import Link from 'next/link'
import { UrlStats } from '@/lib/types'
import { useState } from 'react'

interface Props {
  item: UrlStats & { shortUrl: string }
}

export default function LinkCard({ item }: Props) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard.writeText(item.shortUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const date = new Date(item.createdAt).toLocaleDateString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 hover:shadow-sm transition-shadow">
      {/* Short URL row */}
      <div className="flex items-center gap-2">
        <a
          href={item.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-brand-600 hover:underline text-sm"
        >
          {item.shortUrl}
        </a>
        <button
          onClick={copy}
          className="ml-auto text-xs px-2 py-1 border border-gray-200 rounded
                     hover:bg-gray-50 transition-colors whitespace-nowrap"
        >
          {copied ? '✓' : 'Copy'}
        </button>
      </div>

      {/* Original URL */}
      <p className="text-xs text-gray-400 truncate" title={item.originalUrl}>
        {item.originalUrl}
      </p>

      {/* Meta row */}
      <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
        <span>{date}</span>
        <div className="flex items-center gap-3">
          <span className="font-medium text-gray-700">
            {item.clickCount.toLocaleString()} clicks
          </span>
          <Link
            href={`/stats/${item.shortCode}`}
            className="text-brand-500 hover:underline"
          >
            Stats
          </Link>
          <a
            href={item.shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-gray-600"
          >
            Test ↗
          </a>
        </div>
      </div>
    </div>
  )
}
