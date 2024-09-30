import {
  ActiveDialogueState,
  Exchange,
  ExchangeResponse,
} from './dialogue.types'

type ActiveDialogueActions =
  | { type: 'sendQuestion'; question: Exchange['question'] }
  | { type: 'receiveAnswer'; response: ExchangeResponse }
  | { type: 'onError'; message: string }
  | { type: 'clear' }

export const initialActiveDialogueState = {
  exchanges: [],
  selectedExchange: {
    references: undefined,
  },
  newExchange: undefined,
}

export function activeDialogueReducer(
  state: ActiveDialogueState,
  action: ActiveDialogueActions,
): ActiveDialogueState {
  switch (action.type) {
    case 'sendQuestion':
      return {
        ...state,
        selectedExchange: {
          references: undefined,
        },
        newExchange: {
          question: action.question,
          answer: { type: 'pending' },
        },
      }
    case 'receiveAnswer': {
      if (state.newExchange === undefined) {
        return state
      }
      return {
        ...state,
        newExchange: undefined,
        selectedExchange: {
          references: action.response.references,
        },
        exchanges: [
          ...state.exchanges,
          {
            id: action.response.exchangeId,
            question: state.newExchange.question,
            answer: {
              type: 'response',
              value: action.response.answer,
            },
          },
        ],
      }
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
