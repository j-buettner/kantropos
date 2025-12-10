/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  env: getAppEnv(),
}

export default nextConfig

/** @type {import('./environment.d.ts').AppEnv} */
function getAppEnv() {
  switch (process.env.APP_ENV) {
    case 'staging':
      return {
        BASE_API_URL: 'https://kantropos.staging.mumie.net/api',
        KEYCLOAK_URL: 'https://kantropos.staging.mumie.net/auth',
        KEYCLOAK_REALM: 'kantropos-staging',
        KEYCLOAK_CLIENT_ID: 'kantropos-webapp',
        TAB_KEYS: 'history',
      }
    case 'production':
      return {
        BASE_API_URL: 'http://172.20.240.80/api',
        KEYCLOAK_URL: 'http://172.20.240.80/auth',
        KEYCLOAK_REALM: 'kantropos-production',
        KEYCLOAK_CLIENT_ID: 'kantropos-webapp',
        TAB_KEYS: 'history',
      }
    default:
      return {
        BASE_API_URL: 'http://localhost:8080',
        KEYCLOAK_URL: 'http://localhost:9090/auth/',
        KEYCLOAK_REALM: 'development',
        KEYCLOAK_CLIENT_ID: 'kantropos-webapp',
        TAB_KEYS: 'history, example',
      }
  }
}
