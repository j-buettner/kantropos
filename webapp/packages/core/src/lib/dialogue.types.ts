export interface ExchangeResponse {
  dialogueId: string
  exchangeId: number
  answer: string
  references: Reference[]
  corpora: Array<string>
}

export interface DialogueResponse {
  lastExchangeId: Exchange['id']
  lastReferences: Reference[]
  exchanges: Array<{
    exchangeId: ExchangeResponse['exchangeId']
    question: Exchange['question']
    answer: ExchangeResponse['answer']
    corpora: Exchange['corpora']
    deepSearch: DeepSearchResponse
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
  corpora: ExchangeResponse['corpora']
  deepSearch?: DeepSearch
}

export type ExchangeAnswer =
  | { type: 'response'; value: ExchangeResponse['answer'] }
  | { type: 'error'; value: string }
  | { type: 'pending' }

export interface Reference {
  corpus: string
  title?: string
  publicationYear?: number
  paperAbstract?: string
  authors?: string[]
  filename: string
  sourceNodes: SourceNode[]
}

interface SourceNode {
  excerpt: string
  score: number
}
export type FollowUpExchange = Omit<Exchange, 'deepSearch'>

interface DeepSearch {
  totalNumberOfFollowUps: number
  followUps: FollowUpExchange[]
  synthesizedAnswer?: string
}

export interface ExtendedFollowUpExchangeResponse extends FollowUpExchangeResponse {
  relatedExchangeId: number
}

export type SynthesizedAnswerResponse = {
  answer: string
  relatedExchangeId: number
}

interface FollowUpExchangeResponse extends ExchangeResponse {
  question: string
}

interface DeepSearchResponse {
  followUps: FollowUpExchangeResponse[]
  synthesizedAnswer?: string
}