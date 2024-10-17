import { baseUrl } from '@/lib/api'
import { DialogueResponse, Exchange } from '@/lib/dialogue.types'

interface GetDialogueParams {
  dialogueId: string
}

export async function getDialogue(
  args: GetDialogueParams,
  token: string,
): Promise<Array<Exchange>> {
  const url = `${baseUrl}/dialogues/${args.dialogueId}`

  const queryResponse = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (queryResponse.status !== 200) {
    throw Error(`errorCode: ${queryResponse.status}`)
  }

  const dialogueResponse = (await queryResponse.json()) as DialogueResponse

  return dialogueResponse.map((entry) => ({
    id: entry.exchangeId,
    question: entry.question,
    answer: {
      type: 'response',
      value: entry.answer,
    },
  }))
}
