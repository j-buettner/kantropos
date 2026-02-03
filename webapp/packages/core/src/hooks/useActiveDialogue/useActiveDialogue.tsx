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
import { Exchange, Reference } from '#lib/dialogue.types.ts'
import { getReferencesForExchange } from '#hooks/useActiveDialogue/getReferencesForExchange.ts'
import { UseGetToken } from '#lib/auth.types.ts'
import { CorpusQuery } from '#lib/corpus.types.ts'
import { getDialogueAsPdf } from '#hooks/useActiveDialogue/getDialogueAsPdf.ts'
import { getPDF } from '#hooks/useActiveDialogue/getPDF.ts'
import { getFollowUpQuestions } from '#hooks/useActiveDialogue/getFollowUpQuestions.ts'
import { processDeepSearch } from '#hooks/useActiveDialogue/processDeepSearch.ts'

export interface UseActiveDialogue {
  sendQuestion: (question: string) => Promise<void>
  state: ActiveDialogueState
  startNewDialogue: () => void
  fetchDialogue: (dialogueId: string) => Promise<void>
  fetchReferencesForExchange: (
    exchangeId: Exchange['id'],
    corpora: Exchange['corpora'],
  ) => Promise<void>
  downloadDialogue: () => Promise<void>
  viewReferencePDF: (reference: Reference) => Promise<void>
  getFollowUpQuestions: (exchangeId?: number) => Promise<void>
  sendFollowUpQuestions: (
    questions: string[],
    exchangeId: number,
  ) => Promise<void>
}

export function useActiveDialogue(
  auth: UseGetToken,
  corpusQuery: CorpusQuery,
): UseActiveDialogue {
  const dialogueId = useSearchParams().get('did')
  const [activeDialogue, dispatch] = useReducer(
    activeDialogueReducer,
    initialActiveDialogueState,
  )

  const actions = useActions(dispatch, dialogueId, auth.getToken, corpusQuery)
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
  corpusQuery: CorpusQuery,
) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { onCorpusChange } = corpusQuery

  return {
    sendQuestion: useCallback(
      async (question: string) => {
        if (
          question === '' ||
          corpusQuery.loading ||
          !corpusQuery.selectedCorpus
        ) {
          return
        }

        dispatch({
          type: 'sendQuestion',
          question,
          corpora: [corpusQuery.selectedCorpus.corpus],
        })

        try {
          const token = await getToken()
          const exchangeResponse = await postExchange(
            {
              question,
              dialogueId,
              corpusId: corpusQuery.selectedCorpus.corpus,
            },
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
          dispatch({ type: 'onQuestionError', message: errorMessage })
        }
      },
      [dispatch, pathname, getToken, dialogueId, searchParams, corpusQuery],
    ),

    fetchDialogue: useCallback(
      async (dialogueId: string) => {
        try {
          dispatch({ type: 'loadDialogue', dialogueId })

          const token = await getToken()
          const dialogueResponse = await getDialogue({ dialogueId }, token)

          const selectedExchangeCorpus =
            dialogueResponse.selectedExchange.corpora[0]
          if (selectedExchangeCorpus) {
            onCorpusChange(selectedExchangeCorpus)
          }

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
          dispatch({ type: 'onQuestionError', message: errorMessage })
        }
      },
      [dispatch, getToken, onCorpusChange],
    ),

    fetchReferencesForExchange: useCallback(
      async (exchangeId: Exchange['id'], corpora: Exchange['corpora']) => {
        if (dialogueId === null) {
          return
        }

        dispatch({ type: 'loadReferences', exchangeId, corpora })

        const token = await getToken()
        const referencesResponse = await getReferencesForExchange(
          { dialogueId, exchangeId },
          token,
        )

        dispatch({
          type: 'showReferences',
          response: { exchangeId, references: referencesResponse, corpora },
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
        dispatch({
          type: 'onError',
          message: 'There was an error creating the chat export file.',
        })
      }
    }, [getToken, dialogueId, dispatch]),

    viewReferencePDF: useCallback(
      async ({ corpus, filename }: Reference) => {
        try {
          const token = await getToken()
          const pdf = await getPDF({ corpus, filename }, token)
          window.open(URL.createObjectURL(pdf), '_blank')
        } catch (e: unknown) {
          dispatch({
            type: 'onError',
            message: 'There was an error loading the PDF file.',
          })
        }
      },
      [dispatch, getToken],
    ),
    getFollowUpQuestions: useCallback(
      async (exchangeId?: number) => {
        if (!dialogueId || !exchangeId || corpusQuery.loading) {
          return
        }

        dispatch({
          type: 'getFollowUpQuestions',
          exchangeId,
        })

        try {
          const token = await getToken()
          const deepSearchResponse = await getFollowUpQuestions(
            {
              dialogueId,
              exchangeId,
            },
            token,
          )

          dispatch({
            type: 'receiveFollowUpQuestions',
            response: deepSearchResponse,
            exchangeId,
          })
        } catch (e: unknown) {
          let errorMessage =
            'There was an unknown error for the request. Is the LLM available?'
          if (e instanceof Error) {
            errorMessage = `There was an error processing your request: ${e.message}`
          }
          dispatch({
            type: 'onFollowUpQuestionError',
            message: errorMessage,
            exchangeId,
          })
        }
      },
      [dispatch, getToken, corpusQuery, dialogueId],
    ),
    sendFollowUpQuestions: useCallback(
      async (questions: string[], exchangeId: number) => {
        if (
          !dialogueId ||
          questions.length === 0 ||
          corpusQuery.loading ||
          !corpusQuery.selectedCorpus
        ) {
          return
        }
        dispatch({
          type: 'sendFollowUpQuestions',
          totalCountOfFollowUpQuestions: questions.length,
        })

        try {
          const token = await getToken()
          await processDeepSearch(
            {
              dialogueId,
              corpus: corpusQuery.selectedCorpus.corpus,
              exchangeId,
              questions,
              dispatch,
            },
            token,
          )
        } catch (e: unknown) {
          let errorMessage =
            'There was an unknown error for the request. Is the LLM available?'
          if (e instanceof Error) {
            errorMessage = `There was an error processing your request: ${e.message}`
          }
          dispatch({ type: 'onError', message: errorMessage })
        }
      },
      [dispatch, getToken, dialogueId, corpusQuery],
    ),
  }
}
