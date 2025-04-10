import { useKeycloakContext } from '#auth/keycloak/KeycloakProvider.tsx'
import { useCallback } from 'react'

export function useGetToken(): () => Promise<string> {
  const keycloak = useKeycloakContext()
  return useCallback(async () => {
    await keycloak.updateToken(1)
    if (keycloak.token === undefined) {
      return ''
    }
    return keycloak.token
  }, [keycloak])
}
