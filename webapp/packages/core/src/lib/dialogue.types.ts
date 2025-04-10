export interface ExchangeResponse {
  dialogueId: string
  exchangeId: number
  answer: string
  references: Reference[]
}

export interface DialogueResponse {
  lastExchangeId: Exchange['id']
  lastReferences: Reference[]
  exchanges: Array<{
    exchangeId: ExchangeResponse['exchangeId']
    question: Exchange['question']
    answer: ExchangeResponse['answer']
  }>
}

export type DialoguesResponse = Array<{
  dialogueId: ExchangeResponse['dialogueId']
  createdDate: string
  lastModifiedDate: string
  title: Exchange['question']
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
