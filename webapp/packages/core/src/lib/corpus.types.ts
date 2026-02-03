interface CorpusData {
  corpus: string;
  displayName: string
  description: string
}

export interface CorporaResponse {
  availableCorpora: CorpusData[];
  defaultCorpus: CorpusData
}
export type CorpusQuery = Omit<ActiveCorpusState, 'defaultCorpus'> & {
  onCorpusChange: (corpusId: string) => void
  fetchAvailableCorpora: () => Promise<void>
}

export interface Corpora extends CorporaResponse {
  selectedCorpus: CorpusData
}

export interface ActiveCorpusState {
  selectedCorpus?: CorpusData
  availableCorpora: CorpusData[]
  defaultCorpus?: CorpusData
  loading: boolean
  error?: string
}