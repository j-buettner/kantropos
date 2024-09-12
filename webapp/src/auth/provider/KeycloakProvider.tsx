'use client'

import React, { createContext, PropsWithChildren, useContext } from 'react'
import { Authentication } from '@/auth/components/Authentication'
import { KeycloakProps } from '@/auth/types/auth'
import { useInitKeycloak } from '@/auth/provider/useInitKeycloak'

const KeycloakContext = createContext<KeycloakProps | undefined>(undefined)

export function KeycloakProvider(props: PropsWithChildren) {
  const keycloakProps = useInitKeycloak()
  return (
    <KeycloakContext.Provider value={keycloakProps}>
      <Authentication>{props.children}</Authentication>
    </KeycloakContext.Provider>
  )
}

export function useOptionalKeycloak(): KeycloakProps | undefined {
  return useContext(KeycloakContext)
}

export function useKeycloak(): KeycloakProps {
  const keycloakContext = useContext(KeycloakContext)
  if (keycloakContext === undefined) {
    throw Error(
      'KeycloakProvider is not available as a parent or not initialized',
    )
  }
  return keycloakContext
}
