import ShortenForm from '@/components/ShortenForm'

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold text-gray-900">
          Shorten your URL
        </h1>
        <p className="text-gray-500">
          Paste a long URL below and get a short link instantly.
        </p>
      </div>

      {/* Form */}
      <ShortenForm />

      {/* Feature hints */}
      <div className="grid grid-cols-3 gap-4 pt-4">
        {[
          { icon: '⚡', label: 'Fast redirect',   desc: 'Redis cache hit ~0.1ms' },
          { icon: '📊', label: 'Click analytics', desc: 'Real-time via Kafka' },
          { icon: '🔒', label: 'Rate limited',    desc: '10 req/min per IP' },
        ].map(f => (
          <div key={f.label} className="text-center p-4 bg-white border border-gray-200 rounded-xl">
            <div className="text-2xl mb-1">{f.icon}</div>
            <p className="text-sm font-medium text-gray-700">{f.label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
