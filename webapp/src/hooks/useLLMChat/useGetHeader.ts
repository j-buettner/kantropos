import { useKeycloak } from '@/auth/provider/KeycloakProvider'

export function useGetHeader(): HeadersInit {
  const { token } = useKeycloak()
  return { Authorization: `Bearer ${token}` }
}
