'use client'

import { useEffect, useRef, useState } from 'react'
import Keycloak from 'keycloak-js'

export function useInitKeycloak(): Keycloak | undefined {
  const keycloakInitialized = useRef(false)
  const [keycloak, setKeycloak] = useState<Keycloak | undefined>(undefined)

  useEffect(() => {
    if (keycloakInitialized.current) {
      return
    }

    keycloakInitialized.current = true

    async function initKeycloak() {
      const Keycloak = (await import('keycloak-js')).default
      const keycloak = new Keycloak({
        url: process.env.KEYCLOAK_URL,
        realm: process.env.KEYCLOAK_REALM,
        clientId: process.env.KEYCLOAK_CLIENT_ID,
      })

      try {
        const authenticated = await keycloak.init({
          onLoad: 'login-required',
          checkLoginIframe: false,
        })
        if (!authenticated) {
          return
        }
      } catch (error: unknown) {
        console.error('Failed to initialize Keycloak', error)
      } finally {
        setKeycloak(keycloak)
      }
    }

    void initKeycloak()
  }, [])

  return keycloak
}
