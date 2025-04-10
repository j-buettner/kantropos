import { baseApiUrl } from '#lib/api.ts'
import { ExchangeResponse } from '#lib/dialogue.types.ts'

interface PostExchangeParams {
  question: string
  dialogueId?: string | null
}

export async function postExchange(
  args: PostExchangeParams,
  token: string,
): Promise<ExchangeResponse> {
  let url = `${baseApiUrl}/dialogues`
  if (args.dialogueId) {
    url = `${url}/${args.dialogueId}/exchanges`
  }
  const queryResponse = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    method: 'POST',
    body: args.question,
  })
  if (queryResponse.status !== 200) {
    throw Error(`errorCode: ${queryResponse.status}`)
  }

  return (await queryResponse.json()) as ExchangeResponse
}
