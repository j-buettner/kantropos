export interface CorpusData {
  corpus: string;
  displayName: string
  description: string
}

export interface Corpora {
  availableCorpora: CorpusData[];
  defaultCorpus: CorpusData
}
export interface CorpusQuery {
  selectedCorpus: CorpusData
  availableCorpora: CorpusData[]
  defaultCorpus: CorpusData
  onCorpusChange: (corpusId: string) => void
  loading: boolean
}