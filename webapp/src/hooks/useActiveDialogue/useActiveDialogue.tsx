import { useCallback, useReducer } from 'react'
import { postExchange } from './postExchange'
import { useGetToken } from './useGetToken'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  activeDialogueReducer,
  initialActiveDialogueState,
} from './activeDialogueReducer'
import { ActiveDialogueState } from '@/hooks'

export interface UseActiveDialogue {
  sendQuestion: (question: string) => Promise<void>
  state: ActiveDialogueState
  startNewDialogue: () => void
}

export function useActiveDialogue(): UseActiveDialogue {
  const getToken = useGetToken()
  const router = useRouter()
  const pathname = usePathname()
  const dialogueId = useSearchParams().get('did')
  const [activeDialogue, dispatch] = useReducer(
    activeDialogueReducer,
    initialActiveDialogueState,
  )

  const sendQuestion = useCallback(
    async (question: string) => {
      if (question === '') {
        return
      }

      dispatch({ type: 'sendQuestion', question })

      try {
        const token = await getToken()
        const exchangeResponse = await postExchange(
          { question, dialogueId },
          token,
        )

        dispatch({ type: 'receiveAnswer', response: exchangeResponse })
        router.replace(`${pathname}?did=${exchangeResponse.dialogueId}`)
      } catch (e: unknown) {
        let errorMessage =
          'There was an unknown error for the request. Is the LLM available?'
        if (e instanceof Error) {
          errorMessage = `There was an error processing your request: ${e.message}`
        }
        dispatch({ type: 'onError', message: errorMessage })
      }
    },
    [pathname, router, getToken, dialogueId],
  )

  const startNewDialogue = useCallback(() => {
    dispatch({ type: 'clear' })
    router.replace(pathname)
  }, [router, pathname])

  return {
    sendQuestion,
    startNewDialogue,
    state: activeDialogue,
  }
}
