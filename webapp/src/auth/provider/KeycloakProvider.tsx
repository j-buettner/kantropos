'use client'

import React, { createContext, PropsWithChildren, useContext } from 'react'
import { useInitKeycloak } from '@/auth/provider/useInitKeycloak'
import { CenterLead } from '@/auth/components/CenterLead'
import Keycloak from 'keycloak-js'

const KeycloakContext = createContext<Keycloak | undefined>(undefined)

export function KeycloakProvider(props: PropsWithChildren) {
  const keycloak = useInitKeycloak()

  if (keycloak === undefined) {
    return <CenterLead>Loading...</CenterLead>
  }

  const userRoles = keycloak.tokenParsed?.realm_access?.roles ?? []
  const hasPermission = userRoles.includes('uma_authorization')

  if (!keycloak.authenticated && !hasPermission) {
    return <CenterLead>Permission denied</CenterLead>
  }

  return (
    <KeycloakContext.Provider value={keycloak}>
      {props.children}
    </KeycloakContext.Provider>
  )
}

interface User {
  name: string
  roles: string[]
  logout: () => Promise<void>
}

export function useUserContext(): User {
  const keycloak = useKeycloakContext()

  if (keycloak.tokenParsed === undefined) {
    throw Error('Keycloak does not have a valid token')
  }

  return {
    name: keycloak.tokenParsed.preferred_username,
    roles: keycloak.tokenParsed.realm_access?.roles ?? [],
    logout: keycloak.logout,
  }
}

export function useKeycloakContext(): Keycloak {
  const keycloak = useContext(KeycloakContext)
  if (keycloak === undefined) {
    throw Error(
      'KeycloakProvider is not available as a parent or not initialized',
    )
  }
  return keycloak
}
