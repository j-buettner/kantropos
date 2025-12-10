import 'next'

export interface AppEnv {
  BASE_API_URL: string
  KEYCLOAK_URL: string
  KEYCLOAK_REALM: string
  KEYCLOAK_CLIENT_ID: string
  TAB_KEYS: string
  [p: string]: string
}

declare global {
  namespace NodeJS {
    interface ProcessEnv extends AppEnv {
      NODE_ENV: 'development' | 'production'
      APP_ENV?: 'staging' | 'production'
    }
  }
}
