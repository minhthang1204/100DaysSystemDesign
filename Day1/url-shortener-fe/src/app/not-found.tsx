import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="text-center py-24 space-y-4">
      <p className="text-6xl font-bold text-gray-200">404</p>
      <h2 className="text-xl font-semibold text-gray-700">Page not found</h2>
      <p className="text-gray-400 text-sm">
        The short link you are looking for does not exist or has expired.
      </p>
      <Link
        href="/"
        className="inline-block mt-4 px-5 py-2.5 bg-brand-600 text-white
                   text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors"
      >
        Go home
      </Link>
    </div>
  )
}
