export interface ActiveDialogueState {
  dialogueId?: ExchangeResponse['dialogueId']
  exchanges: Exchange[]
  selectedExchange?: {
    exchangeId: Exchange['id']
    references: Reference[] | undefined
  }
  newExchange: Omit<Exchange, 'id'> | undefined
  loading: boolean
}

export interface ExchangeResponse {
  dialogueId: string
  exchangeId: number
  answer: string
  references: Reference[]
}

export type DialogueResponse = Array<{
  exchangeId: ExchangeResponse['exchangeId']
  question: Exchange['question']
  answer: ExchangeResponse['answer']
}>

export interface Exchange {
  id: ExchangeResponse['exchangeId']
  question: string
  answer: ExchangeAnswer
}

export type ExchangeAnswer =
  | { type: 'response'; value: ExchangeResponse['answer'] }
  | { type: 'error'; value: string }
  | { type: 'pending' }

export interface Reference {
  title?: string
  publicationYear?: number
  paperAbstract?: string
  authors?: string[]
  sourceNodes: SourceNode[]
}

interface SourceNode {
  excerpt: string
  score: number
}
