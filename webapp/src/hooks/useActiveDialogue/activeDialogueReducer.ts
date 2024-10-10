import {
  ActiveDialogueState,
  Exchange,
  ExchangeResponse,
} from './dialogue.types'

export type ActiveDialogueActions =
  | { type: 'loadDialogue'; dialogueId: ExchangeResponse['dialogueId'] }
  | { type: 'receiveDialogue'; exchanges: Array<Exchange> }
  | { type: 'sendQuestion'; question: Exchange['question'] }
  | { type: 'receiveAnswer'; response: ExchangeResponse }
  | { type: 'onError'; message: string }
  | { type: 'clear' }

export const initialActiveDialogueState: ActiveDialogueState = {
  dialogueId: undefined,
  exchanges: [],
  selectedExchange: undefined,
  newExchange: undefined,
  loading: false,
}

export function activeDialogueReducer(
  state: ActiveDialogueState,
  action: ActiveDialogueActions,
): ActiveDialogueState {
  switch (action.type) {
    case 'loadDialogue':
      return {
        ...state,
        dialogueId: action.dialogueId,
        loading: true,
      }
    case 'receiveDialogue':
      return {
        ...state,
        newExchange: undefined,
        exchanges: action.exchanges,
        loading: false,
      }
    case 'sendQuestion':
      return {
        ...state,
        selectedExchange: undefined,
        newExchange: {
          question: action.question,
          answer: { type: 'pending' },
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
      }

      if (firstExchange) {
        return {
          ...state,
          selectedExchange,
          loading: true,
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
