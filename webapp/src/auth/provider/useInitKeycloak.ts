'use client'

import { useEffect, useRef, useState } from 'react'
import { KeycloakProps } from '@/auth/types/auth'
import Keycloak from 'keycloak-js'

export function useInitKeycloak(): KeycloakProps | undefined {
  const keycloakInstance = useRef<Keycloak>()
  const [keycloakProps, setKeycloakProps] = useState<KeycloakProps | undefined>(
    undefined,
  )

  useEffect(() => {
    if (keycloakInstance.current !== undefined) {
      return
    }

    const keycloak = new Keycloak({
      url: 'https://idp.mumie.net/auth/',
      realm: 'kantropos',
      clientId: 'kantropos-webapp',
    })
    keycloakInstance.current = keycloak

    keycloak
      .init({
        onLoad: 'login-required',
        checkLoginIframe: false,
      })
      .then((auth) => {
        setKeycloakProps(() => {
          const props = {
            authenticated: auth,
            logout: keycloak.logout,
            token: keycloak.token,
          }
          if (!auth) {
            return props
          }
          return {
            ...props,
            user: {
              name: keycloak.tokenParsed?.preferred_username,
              roles: keycloak.tokenParsed?.realm_access?.roles,
            },
          }
        })
      })
      .catch((err) => console.error('Failed to initialize Keycloak', err))
  }, [])

  return keycloakProps
}
