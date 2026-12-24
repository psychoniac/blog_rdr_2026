
import type { ReactNode } from 'react'
import { ThemeProvider } from '@/app/components/theme-provider'
import { SiteHeader } from '../app/components/Site_Header'
import './globals.css'
import { Footer } from '../app/components/Footer'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-svh bg-background text-foreground antialiased">
        <ThemeProvider>
          <SiteHeader />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}