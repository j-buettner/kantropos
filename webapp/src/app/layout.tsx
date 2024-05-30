import '@/styles/globals.css'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { Inter } from 'next/font/google'
import { cn } from '@/lib/utils'
import { ThemeProvider } from '@/components/ThemeProvider'
import { ThemeToggle } from '@/components/ThemeToggle'

const fontSans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: 'Kantropos',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body
        className={cn(
          'flex flex-col gap-y-12 items-stretch min-h-screen bg-background font-sans antialiased',
          fontSans.variable,
        )}
      >
        <ThemeProvider
          attribute='class'
          defaultTheme='system'
          enableSystem
          disableTransitionOnChange
        >
          <header className='h-16 w-full flex justify-between items-center border-b border-border/40 px-8'>
            <div>
              <span className='text-xl font-semibold'>Kantropos</span>
            </div>
            <div>
              <ThemeToggle />
            </div>
          </header>
          <div className='px-8'>{children}</div>
        </ThemeProvider>
      </body>
    </html>
  )
}
