import React, { PropsWithChildren } from 'react'
import { useOptionalKeycloak } from '@/auth/provider/KeycloakProvider'
import { CenterLead } from '@/auth/components/CenterLead'

export function Authentication(props: PropsWithChildren) {
  const keycloakInstance = useOptionalKeycloak()

  if (keycloakInstance === undefined) {
    return <CenterLead>Loading...</CenterLead>
  }

  const { authenticated, user } = keycloakInstance
  const hasPermission = user?.roles?.includes('uma_authorization')

  if (!authenticated || !hasPermission) {
    return <CenterLead>Permission denied</CenterLead>
  }

  return props.children
}
