'use client'

import { useEffect, useRef, useState } from 'react'
import Keycloak, { KeycloakConfig } from 'keycloak-js'

export function useInitKeycloak(config: KeycloakConfig): Keycloak | undefined {
  const keycloakInitialized = useRef(false)
  const [keycloak, setKeycloak] = useState<Keycloak | undefined>(undefined)

  useEffect(() => {
    if (keycloakInitialized.current) {
      return
    }

    keycloakInitialized.current = true

    async function initKeycloak(config: KeycloakConfig) {
      const Keycloak = (await import('keycloak-js')).default
      const keycloak = new Keycloak(config)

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

    void initKeycloak(config)
  }, [config])

  return keycloak
}
