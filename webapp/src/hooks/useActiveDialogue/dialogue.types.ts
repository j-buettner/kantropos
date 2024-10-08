export interface ActiveDialogueState {
  exchanges: Exchange[]
  selectedExchange: {
    references: Reference[] | undefined
  }
  newExchange: Omit<Exchange, 'id'> | undefined
}

export interface ExchangeResponse {
  dialogueId: string
  exchangeId: number
  answer: string
  references: Reference[]
}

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
