type GetToken = () => Promise<string>

export interface UseGetToken {
  getToken: GetToken
}
