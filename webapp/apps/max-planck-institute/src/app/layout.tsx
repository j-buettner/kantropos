import '#styles/globals.css'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { Inter } from 'next/font/google'
import { cn } from '@kantropos/core/utils'
import { KeycloakProvider } from '@kantropos/core/auth'

const fontSans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: 'Kantropos - Max Planck Institute',
}

const keycloakConfig = {
  url: process.env.KEYCLOAK_URL,
  realm: process.env.KEYCLOAK_REALM,
  clientId: process.env.KEYCLOAK_CLIENT_ID,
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
          'bg-background text-foreground font-sans antialiased',
          fontSans.variable,
        )}
      >
        <KeycloakProvider config={keycloakConfig}>{children}</KeycloakProvider>
      </body>
    </html>
  )
}
