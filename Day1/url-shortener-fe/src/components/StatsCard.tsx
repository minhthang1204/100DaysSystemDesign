import { UrlStats } from '@/lib/types'

interface Props {
  stats: UrlStats
  shortUrl: string
}

export default function StatsCard({ stats, shortUrl }: Props) {
  const date = new Date(stats.createdAt).toLocaleString('vi-VN')

  return (
    <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
      {/* Click count — hero metric */}
      <div className="p-6 text-center">
        <p className="text-5xl font-bold text-brand-600">
          {stats.clickCount.toLocaleString()}
        </p>
        <p className="text-sm text-gray-400 mt-1">total clicks</p>
      </div>

      {/* Detail rows */}
      <dl className="divide-y divide-gray-100">
        {[
          { label: 'Short URL',     value: shortUrl,          link: shortUrl },
          { label: 'Original URL',  value: stats.originalUrl, link: stats.originalUrl },
          { label: 'Short code',    value: stats.shortCode },
          { label: 'Created at',    value: date },
        ].map(row => (
          <div key={row.label} className="flex gap-4 px-6 py-3">
            <dt className="text-sm text-gray-400 w-28 shrink-0">{row.label}</dt>
            <dd className="text-sm text-gray-900 break-all">
              {row.link ? (
                <a
                  href={row.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-600 hover:underline"
                >
                  {row.value}
                </a>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
