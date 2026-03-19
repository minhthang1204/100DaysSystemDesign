'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  return (
    <div className="text-center py-24 space-y-4">
      <p className="text-4xl">⚠️</p>
      <h2 className="text-xl font-semibold text-gray-700">Something went wrong</h2>
      <p className="text-sm text-gray-400">{error.message}</p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-brand-600 text-white text-sm rounded-lg
                   hover:bg-brand-700 transition-colors"
      >
        Try again
      </button>
    </div>
  )
}
