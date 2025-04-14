import { baseApiUrl } from '#lib/api.ts'
import { DialoguesResponse } from '#lib/dialogue.types.ts'

export async function getDialogues(token: string): Promise<DialoguesResponse> {
  const url = `${baseApiUrl}/dialogues`

  const queryResponse = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (queryResponse.status !== 200) {
    throw Error(`errorCode: ${queryResponse.status}`)
  }

  return (await queryResponse.json()) as DialoguesResponse
}
