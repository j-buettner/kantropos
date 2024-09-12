export interface User {
  name: string
  roles?: string[]
}

export interface KeycloakProps {
  authenticated: boolean
  user?: User
  logout: () => Promise<void>
  token: string | undefined
}
