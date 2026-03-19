'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/',          label: 'Shorten' },
  { href: '/dashboard', label: 'Dashboard' },
]

export default function Navbar() {
  const path = usePathname()

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 max-w-3xl flex items-center justify-between h-14">
        <Link href="/" className="font-bold text-brand-600 text-lg tracking-tight">
          ✂ Shortly
        </Link>

        <div className="flex gap-1">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                path === l.href
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
          {process.env.NEXT_PUBLIC_BE_NAME ?? 'BE'}
        </span>
      </div>
    </nav>
  )
}
