import { Exchange, ExchangeResponse, Reference } from '#lib/dialogue.types.ts'
import { DeepSearchResponse, FollowUpQuestion } from '#lib/deep-search.types.ts'

export type ActiveDialogueActions =
  | { type: 'loadDialogue'; dialogueId: ExchangeResponse['dialogueId'] }
  | {
      type: 'receiveDialogue'
      activeDialogue: Pick<
        ActiveDialogueState,
        'exchanges' | 'selectedExchange'
      >
    }
  | {
      type: 'sendQuestion'
      question: Exchange['question']
      corpora: Exchange['corpora']
    }
  | { type: 'receiveAnswer'; response: ExchangeResponse }
  | {
      type: 'loadReferences'
      exchangeId: Exchange['id']
      corpora: Exchange['corpora']
    }
  | {
      type: 'showReferences'
      response: {
        exchangeId: Exchange['id']
        references: Reference[]
        corpora: Exchange['corpora']
      }
    }
  | {
      type: 'getFollowUpQuestions'
    }
  | {
      type: 'receiveFollowUpQuestions'
      response: { followUpQuestions: FollowUpQuestion[] }
    }
  | { type: 'onFollowUpQuestionError'; message: string }
  | { type: 'onError'; message: string }
  | { type: 'clear' }

export interface ActiveDialogueState {
  dialogueId?: ExchangeResponse['dialogueId']
  exchanges: Exchange[]
  selectedExchange?: {
    exchangeId: Exchange['id']
    references: Reference[] | undefined
    corpora: Array<string>
  }
  newExchange: Omit<Exchange, 'id'> | undefined
  loading: boolean
  refetchHistory?: number
  deepSearch: DeepSearchResponse | undefined
}

export const initialActiveDialogueState: ActiveDialogueState = {
  dialogueId: undefined,
  exchanges: [],
  selectedExchange: undefined,
  newExchange: undefined,
  loading: false,
  deepSearch: undefined,
}

export function activeDialogueReducer(
  state: ActiveDialogueState,
  action: ActiveDialogueActions,
): ActiveDialogueState {
  switch (action.type) {
    case 'loadDialogue':
      return {
        ...state,
        deepSearch: undefined,
        dialogueId: action.dialogueId,
        loading: true,
      }
    case 'receiveDialogue':
      return {
        ...state,
        newExchange: undefined,
        selectedExchange: action.activeDialogue.selectedExchange,
        exchanges: action.activeDialogue.exchanges,
        loading: false,
      }
    case 'sendQuestion':
      return {
        ...state,
        selectedExchange: undefined,
        deepSearch: undefined,
        newExchange: {
          question: action.question,
          answer: { type: 'pending' },
          corpora: action.corpora,
        },
      }
    case 'receiveAnswer': {
      if (state.newExchange === undefined) {
        return state
      }

      const firstExchange = state.exchanges.length === 0
      const selectedExchange = {
        exchangeId: action.response.exchangeId,
        references: action.response.references,
        corpora: action.response.corpora,
      }

      if (firstExchange) {
        return {
          ...state,
          selectedExchange,
          loading: true,
          refetchHistory: Date.now(),
        }
      }

      return {
        ...state,
        newExchange: undefined,
        selectedExchange,
        exchanges: [
          ...state.exchanges,
          {
            id: action.response.exchangeId,
            question: state.newExchange.question,
            answer: {
              type: 'response',
              value: action.response.answer,
            },
            corpora: action.response.corpora,
          },
        ],
      }
    }
    case 'loadReferences':
      return {
        ...state,
        selectedExchange: {
          exchangeId: action.exchangeId,
          references: undefined,
          corpora: action.corpora,
        },
      }
    case 'showReferences':
      return {
        ...state,
        selectedExchange: {
          exchangeId: action.response.exchangeId,
          references: action.response.references,
          corpora: action.response.corpora,
        },
      }
    case 'getFollowUpQuestions':
      return {
        ...state,
        deepSearch: {
          status: 'pending',
          payload: 'generating follow-up questions...',
        },
      }
    case 'receiveFollowUpQuestions':
      return {
        ...state,
        deepSearch: {
          status: 'success',
          payload: action.response.followUpQuestions,
        },
      }
    case 'onFollowUpQuestionError':
      return {
        ...state,
        deepSearch: {
          status: 'error',
          payload: action.message,
        },
      }
    case 'onError': {
      if (state.newExchange === undefined) {
        return state
      }
      return {
        ...state,
        newExchange: {
          ...state.newExchange,
          answer: { type: 'error', value: action.message },
        },
      }
    }
    case 'clear':
      return initialActiveDialogueState
    default:
      return state
  }
}
