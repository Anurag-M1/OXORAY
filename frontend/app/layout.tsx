import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Oxoray — LinkedIn Automation Admin',
  description: 'Unified admin panel for LinkedIn automation with engine control, CRM, and ML insights',
  icons: {
    icon: [
      {
        url: '/icon.svg?v=2',
        type: 'image/svg+xml',
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  )
}
