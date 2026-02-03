import { baseApiUrl } from '#lib/api.ts'
import { CorporaResponse } from '#lib/corpus.types.ts'

export async function getCorpora(token: string): Promise<CorporaResponse> {
  const url = `${baseApiUrl}/corpora`

  const queryResponse = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (queryResponse.status !== 200) {
    throw Error(`errorCode: ${queryResponse.status}`)
  }
  return (await queryResponse.json()) as CorporaResponse
}
