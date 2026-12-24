import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ParkEasy — Smart Rental Parking',
  description: 'Find, book, and rent parking spaces across India.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>{children}</body>
    </html>
  )
}