import { baseApiUrl } from '#lib/api.ts'
import { DialogueResponse, Exchange, Reference } from '#lib/dialogue.types.ts'

interface GetDialogueParams {
  dialogueId: string
}

interface ActiveDialogue {
  selectedExchange: {
    exchangeId: Exchange['id']
    references: Reference[]
    corpora: Exchange['corpora']
  }
  exchanges: Exchange[]
}

export async function getDialogue(
  args: GetDialogueParams,
  token: string,
): Promise<ActiveDialogue> {
  const url = `${baseApiUrl}/dialogues/${args.dialogueId}`

  const queryResponse = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (queryResponse.status !== 200) {
    throw Error(`errorCode: ${queryResponse.status}`)
  }

  const dialogueResponse = (await queryResponse.json()) as DialogueResponse

  return {
    selectedExchange: {
      exchangeId: dialogueResponse.lastExchangeId,
      references: dialogueResponse.lastReferences,
      corpora:
        dialogueResponse.exchanges.find(
          (exchange) => exchange.exchangeId === dialogueResponse.lastExchangeId,
        )?.corpora ?? [],
    },
    exchanges: dialogueResponse.exchanges.map((entry) => ({
      id: entry.exchangeId,
      question: entry.question,
      answer: {
        type: 'response',
        value: entry.answer,
      },
      corpora: entry.corpora,
    })),
  }
}
