import { ActiveCorpusState, Corpora } from '#lib/corpus.types.ts'

export type ActiveCorpusActions =
  | { type: 'loadAvailableCorpora' }
  | { type: 'setAvailableCorpora'; response: Corpora }
  | { type: 'onCorpusChange'; corpusId: string }
  | { type: 'onError'; message: string }

export const initialActiveCorpusState: ActiveCorpusState = {
  selectedCorpus: undefined,
  availableCorpora: [],
  defaultCorpus: undefined,
  loading: false,
}

export function activeCorpusReducer(
  state: ActiveCorpusState,
  action: ActiveCorpusActions,
): ActiveCorpusState {
  switch (action.type) {
    case 'loadAvailableCorpora': {
      return { ...state, loading: true, error: undefined }
    }
    case 'setAvailableCorpora': {
      return {
        ...state,
        ...action.response,
        loading: false,
        error: undefined,
      }
    }
    case 'onCorpusChange': {
      const newCorpus =
        state.availableCorpora.find(
          (corpus) => corpus.corpus === action.corpusId,
        ) ?? state.defaultCorpus
      if (!newCorpus) {
        return { ...state }
      }
      return { ...state, selectedCorpus: newCorpus }
    }
    case 'onError': {
      return { ...state, loading: false, error: action.message }
    }
    default:
      return state
  }
}
