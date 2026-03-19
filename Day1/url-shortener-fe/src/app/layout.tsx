import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'URL Shortener',
  description: 'Shorten your URLs fast',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-10 max-w-3xl">
          {children}
        </main>
        <footer className="text-center py-6 text-sm text-gray-400">
          URL Shortener — {process.env.NEXT_PUBLIC_BE_NAME ?? 'Backend'}
        </footer>
      </body>
    </html>
  )
}
