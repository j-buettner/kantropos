import { Dispatch, useCallback, useEffect, useReducer } from 'react'
import { postExchange } from './postExchange.ts'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  ActiveDialogueActions,
  activeDialogueReducer,
  ActiveDialogueState,
  initialActiveDialogueState,
} from './activeDialogueReducer.ts'
import { getDialogue } from '#hooks/useActiveDialogue/getDialogue.ts'
import { history, updateSearchParams, urlForDialogueId } from '#lib/utils.ts'
import { Exchange } from '#lib/dialogue.types.ts'
import { getReferencesForExchange } from '#hooks/useActiveDialogue/getReferencesForExchange.ts'
import { UseGetToken } from '#lib/auth.types.ts'
import { getDialogueAsPdf } from '#hooks/useActiveDialogue/getDialogueAsPdf.ts'

export interface UseActiveDialogue {
  sendQuestion: (question: string) => Promise<void>
  state: ActiveDialogueState
  startNewDialogue: () => void
  fetchDialogue: (dialogueId: string) => Promise<void>
  fetchReferencesForExchange: (exchangeId: Exchange['id']) => Promise<void>
  downloadDialogue: () => Promise<void>
}

export function useActiveDialogue(auth: UseGetToken): UseActiveDialogue {
  const dialogueId = useSearchParams().get('did')
  const [activeDialogue, dispatch] = useReducer(
    activeDialogueReducer,
    initialActiveDialogueState,
  )

  const actions = useActions(dispatch, dialogueId, auth.getToken)
  useDialogueFromSearchParam(
    dispatch,
    actions.fetchDialogue,
    dialogueId,
    auth.getToken,
  )

  return {
    ...actions,
    state: activeDialogue,
  }
}

function useDialogueFromSearchParam(
  dispatch: Dispatch<ActiveDialogueActions>,
  fetchDialogue: UseActiveDialogue['fetchDialogue'],
  dialogueId: string | null,
  getToken: UseGetToken['getToken'],
) {
  useEffect(() => {
    if (!dialogueId) {
      dispatch({ type: 'clear' })
      return
    }
    void fetchDialogue(dialogueId)
  }, [dispatch, fetchDialogue, getToken, dialogueId])
}

function useActions(
  dispatch: Dispatch<ActiveDialogueActions>,
  dialogueId: string | null,
  getToken: UseGetToken['getToken'],
) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  return {
    sendQuestion: useCallback(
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
          if (dialogueId) {
            return
          }
          const newUrl = urlForDialogueId(
            pathname,
            exchangeResponse.dialogueId,
            searchParams,
          )
          history.replace(newUrl)
        } catch (e: unknown) {
          let errorMessage =
            'There was an unknown error for the request. Is the LLM available?'
          if (e instanceof Error) {
            errorMessage = `There was an error processing your request: ${e.message}`
          }
          dispatch({ type: 'onError', message: errorMessage })
        }
      },
      [dispatch, pathname, getToken, dialogueId, searchParams],
    ),

    fetchDialogue: useCallback(
      async (dialogueId: string) => {
        try {
          dispatch({ type: 'loadDialogue', dialogueId })

          const token = await getToken()
          const dialogueResponse = await getDialogue({ dialogueId }, token)

          dispatch({
            type: 'receiveDialogue',
            activeDialogue: dialogueResponse,
          })
        } catch (e: unknown) {
          let errorMessage =
            'There was an unknown error for fetching the dialogue. Is the LLM available?'
          if (e instanceof Error) {
            errorMessage = `There was an error fetching the dialogue: ${e.message}`
          }
          dispatch({ type: 'onError', message: errorMessage })
        }
      },
      [dispatch, getToken],
    ),

    fetchReferencesForExchange: useCallback(
      async (exchangeId: Exchange['id']) => {
        if (dialogueId === null) {
          return
        }

        dispatch({ type: 'loadReferences', exchangeId })

        const token = await getToken()
        const referencesResponse = await getReferencesForExchange(
          { dialogueId, exchangeId },
          token,
        )

        dispatch({
          type: 'showReferences',
          response: { exchangeId, references: referencesResponse },
        })
      },
      [dispatch, dialogueId, getToken],
    ),

    startNewDialogue: useCallback(() => {
      const updatedSearchParams = updateSearchParams(searchParams, {
        remove: ['did'],
      })
      history.push(`${pathname}?${updatedSearchParams.toString()}`)
    }, [pathname, searchParams]),

    downloadDialogue: useCallback(async () => {
      try {
        if (dialogueId === null) {
          return
        }

        const token = await getToken()
        await getDialogueAsPdf({ dialogueId }, token)
      } catch (e: unknown) {
        //todo
      }
    }, [getToken, dialogueId]),
  }
}
