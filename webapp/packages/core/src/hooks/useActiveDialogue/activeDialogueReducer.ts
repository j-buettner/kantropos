import {
  Exchange,
  ExchangeResponse,
  FollowUpExchange,
  ExtendedFollowUpExchangeResponse,
  Reference,
  SynthesizedAnswerResponse,
} from '#lib/dialogue.types.ts'
import { DeepSearchState, FollowUpQuestion } from '#lib/deep-search.types.ts'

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
      exchangeId: Exchange['id']
    }
  | {
      type: 'receiveFollowUpQuestions'
      exchangeId: Exchange['id']
      response: { followUpQuestions: FollowUpQuestion[] }
    }
  | {
      type: 'onFollowUpQuestionError'
      message: string
      exchangeId: Exchange['id']
    }
  | { type: 'sendFollowUpQuestions'; totalCountOfFollowUpQuestions: number }
  | {
      type: 'receiveFollowUpAnswer'
      response: ExtendedFollowUpExchangeResponse
    }
  | { type: 'receiveSynthesizedAnswer'; response: SynthesizedAnswerResponse }
  | { type: 'clearDeepSearchState' }
  | { type: 'onDeepSearchError' }
  | { type: 'onQuestionError'; message: string }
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
  deepSearch: DeepSearchState | undefined
  totalNumberOfFollowUpQuestions?: number
  error?: string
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
  const updatedState = { ...state, error: undefined }
  switch (action.type) {
    case 'loadDialogue':
      return {
        ...updatedState,
        deepSearch: undefined,
        dialogueId: action.dialogueId,
        loading: true,
      }
    case 'receiveDialogue':
      return {
        ...updatedState,
        newExchange: undefined,
        selectedExchange: action.activeDialogue.selectedExchange,
        exchanges: action.activeDialogue.exchanges,
        loading: false,
      }
    case 'sendQuestion':
      return {
        ...updatedState,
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
        return updatedState
      }

      const firstExchange = state.exchanges.length === 0
      const selectedExchange = {
        exchangeId: action.response.exchangeId,
        references: action.response.references,
        corpora: action.response.corpora,
      }

      if (firstExchange) {
        return {
          ...updatedState,
          selectedExchange,
          loading: true,
          refetchHistory: Date.now(),
        }
      }

      return {
        ...updatedState,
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
        ...updatedState,
        selectedExchange: {
          exchangeId: action.exchangeId,
          references: undefined,
          corpora: action.corpora,
        },
      }
    case 'showReferences':
      return {
        ...updatedState,
        selectedExchange: {
          exchangeId: action.response.exchangeId,
          references: action.response.references,
          corpora: action.response.corpora,
        },
      }
    case 'getFollowUpQuestions':
      return {
        ...updatedState,
        deepSearch: {
          followUpQuestionsState: {
            status: 'pending',
            payload: 'generating follow-up questions...',
            exchangeId: action.exchangeId,
          },
        },
      }
    case 'receiveFollowUpQuestions':
      return {
        ...updatedState,
        deepSearch: {
          followUpQuestionsState: {
            status: 'success',
            payload: action.response.followUpQuestions,
            exchangeId: action.exchangeId,
          },
        },
      }
    case 'sendFollowUpQuestions':
      return {
        ...updatedState,
        totalNumberOfFollowUpQuestions: action.totalCountOfFollowUpQuestions,
        deepSearch: {
          deepSearchProcessState: {
            status: 'pending',
            process: 'followUps',
            progress: {
              counter: 1,
              total: action.totalCountOfFollowUpQuestions,
            },
          },
        },
      }
    case 'receiveFollowUpAnswer': {
      const currentExchange = state.exchanges.find(
        (exchange) => exchange.id === action.response.relatedExchangeId,
      )
      if (
        !currentExchange ||
        !state.totalNumberOfFollowUpQuestions ||
        state.totalNumberOfFollowUpQuestions === 0
      ) {
        return { ...updatedState }
      }

      const restExchanges = state.exchanges.filter(
        (exchange) => exchange.id !== currentExchange.id,
      )

      const selectedExchange = {
        exchangeId: action.response.exchangeId,
        references: action.response.references,
        corpora: action.response.corpora,
      }

      const followUpExchange: FollowUpExchange = {
        id: action.response.exchangeId,
        question: action.response.question,
        answer: {
          type: 'response',
          value: action.response.answer,
        },
        corpora: action.response.corpora,
      }

      const followUpExchanges = Array.from(
        currentExchange.deepSearch?.followUps ?? [],
      )
      followUpExchanges.push(followUpExchange)

      return {
        ...updatedState,
        selectedExchange,
        ...(followUpExchanges.length >= state.totalNumberOfFollowUpQuestions
          ? {
              deepSearch: {
                deepSearchProcessState: {
                  status: 'pending',
                  process: 'synthesizedAnswer',
                },
              },
            }
          : {
              deepSearch: {
                deepSearchProcessState: {
                  status: 'pending',
                  process: 'followUps',
                  progress: {
                    counter: followUpExchanges.length + 1,
                    total: state.totalNumberOfFollowUpQuestions,
                  },
                },
              },
            }),
        exchanges: [
          ...restExchanges,
          {
            ...currentExchange,
            deepSearch: {
              totalNumberOfFollowUps: state.totalNumberOfFollowUpQuestions,
              followUps: followUpExchanges,
            },
          },
        ],
      }
    }
    case 'receiveSynthesizedAnswer': {
      const currentExchange = state.exchanges.find(
        (exchange) => exchange.id === action.response.relatedExchangeId,
      )
      if (
        !currentExchange ||
        !state.totalNumberOfFollowUpQuestions ||
        state.totalNumberOfFollowUpQuestions === 0 ||
        !currentExchange.deepSearch
      ) {
        return { ...updatedState }
      }

      const restExchanges = state.exchanges.filter(
        (exchange) => exchange.id !== currentExchange.id,
      )
      return {
        ...updatedState,
        selectedExchange: undefined,
        exchanges: [
          ...restExchanges,
          {
            ...currentExchange,
            deepSearch: {
              totalNumberOfFollowUps: state.totalNumberOfFollowUpQuestions,
              followUps: currentExchange.deepSearch.followUps,
              synthesizedAnswer: action.response.answer,
            },
          },
        ],
      }
    }
    case 'clearDeepSearchState':
      return {
        ...updatedState,
        totalNumberOfFollowUpQuestions: undefined,
        deepSearch: undefined,
      }
    case 'onDeepSearchError':
      return {
        ...updatedState,
        deepSearch: {
          deepSearchProcessState: {
            status: 'error',
          },
        },
      }
    case 'onFollowUpQuestionError':
      return {
        ...updatedState,
        deepSearch: {
          followUpQuestionsState: {
            status: 'error',
            payload: action.message,
            exchangeId: action.exchangeId,
          },
        },
      }
    case 'onQuestionError': {
      if (state.newExchange === undefined) {
        return updatedState
      }
      return {
        ...updatedState,
        newExchange: {
          ...state.newExchange,
          answer: { type: 'error', value: action.message },
        },
      }
    }
    case 'onError': {
      return {
        ...updatedState,
        error: action.message,
      }
    }
    case 'clear':
      return initialActiveDialogueState
    default:
      return updatedState
  }
}
