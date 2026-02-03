import { UseGetToken } from '#lib/auth.types.ts'
import {
  ActiveCorpusActions,
  activeCorpusReducer,
  initialActiveCorpusState,
} from '#hooks/useCorpora/activeCorpusReducer.ts'
import { Dispatch, useCallback, useEffect, useReducer } from 'react'
import { getCorpora } from '#hooks/useCorpora/getCorpora.ts'
import { CorpusQuery } from '#lib/corpus.types.ts'

export function useActiveCorpus(auth: UseGetToken): CorpusQuery {
  const [activeCorpus, dispatch] = useReducer(
    activeCorpusReducer,
    initialActiveCorpusState,
  )
  const { defaultCorpus, ...state } = activeCorpus

  const actions = useActions(dispatch, auth.getToken)
  const fetchCorpora = actions.fetchAvailableCorpora

  useEffect(() => {
    void fetchCorpora()
  }, [fetchCorpora])

  useEffect(() => {
    if (typeof activeCorpus.selectedCorpus?.corpus === 'string') {
      localStorage.setItem(corpusKey, activeCorpus.selectedCorpus.corpus)
    }
  }, [activeCorpus.selectedCorpus])

  return {
    ...actions,
    ...state,
  }
}

const corpusKey = 'corpusId'
function useActions(
  dispatch: Dispatch<ActiveCorpusActions>,
  getToken: UseGetToken['getToken'],
) {
  return {
    fetchAvailableCorpora: useCallback(async () => {
      dispatch({ type: 'loadAvailableCorpora' })
      try {
        const token = await getToken()
        const { defaultCorpus, availableCorpora } = await getCorpora(token)
        const storageValue = localStorage.getItem(corpusKey)

        dispatch({
          type: 'setAvailableCorpora',
          response: {
            selectedCorpus:
              availableCorpora.find(
                (corpus) => corpus.corpus === storageValue,
              ) ?? defaultCorpus,
            defaultCorpus,
            availableCorpora,
          },
        })
      } catch (e: unknown) {
        dispatch({
          type: 'onError',
          message:
            'There was an error fetching corpora data. Please try again.',
        })
      }
    }, [getToken, dispatch]),
    onCorpusChange: useCallback(
      (corpusId: string) => {
        dispatch({ type: 'onCorpusChange', corpusId })
      },
      [dispatch],
    ),
  }
}
