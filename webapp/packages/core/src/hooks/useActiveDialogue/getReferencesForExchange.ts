import { Exchange, ExchangeResponse, Reference } from '#lib/dialogue.types.ts'
import { baseApiUrl } from '#lib/api.ts'

interface GetDialogueParams {
  dialogueId: ExchangeResponse['dialogueId']
  exchangeId: Exchange['id']
}

export async function getReferencesForExchange(
  args: GetDialogueParams,
  token: string,
): Promise<Reference[]> {
  const url = `${baseApiUrl}/dialogues/${args.dialogueId}/exchanges/${args.exchangeId}`

  const queryResponse = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (queryResponse.status !== 200) {
    throw Error(`errorCode: ${queryResponse.status}`)
  }

  return (await queryResponse.json()) as Reference[]
}
