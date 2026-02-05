import { baseApiUrl } from '#lib/api.ts'
import { fetchEventSource } from '@microsoft/fetch-event-source'
import { Dispatch } from 'react'
import { ActiveDialogueActions } from '#hooks/useActiveDialogue/activeDialogueReducer.ts'

interface ProcessDeepSearchParams {
  dialogueId: string
  exchangeId: number
  corpus: string
  questions: string[]
  dispatch: Dispatch<ActiveDialogueActions>
}

export async function processDeepSearch(
  args: ProcessDeepSearchParams,
  token: string,
): Promise<void> {
  const { corpus, questions, dispatch } = args
  const url = `${baseApiUrl}/dialogues/${args.dialogueId}/exchanges/${args.exchangeId}/deep-search`
  await fetchEventSource(url, {
    openWhenHidden: true,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`, // Keycloak token
    },
    body: JSON.stringify({ corpus, questions }),
    onmessage(msg) {
      if (msg.event === 'follow-up-question-answer') {
        const payload = JSON.parse(msg.data)
        dispatch({
          type: 'receiveFollowUpAnswer',
          response: { ...payload, relatedExchangeId: args.exchangeId },
        })
      }
      if (msg.event === 'synthesized-answer') {
        const payload = JSON.parse(msg.data)
        dispatch({
          type: 'receiveSynthesizedAnswer',
          response: { ...payload, relatedExchangeId: args.exchangeId },
        })
      }
    },
    onclose() {
      dispatch({ type: 'clearDeepSearchState' })
    },
    onerror(err) {
      dispatch({ type: 'onDeepSearchError' })
      throw err // Library will try to reconnect unless you throw
    },
  })
}
