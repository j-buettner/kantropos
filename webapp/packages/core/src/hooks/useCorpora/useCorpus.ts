import { CorpusData, CorpusQuery } from '#lib/corpus.types.ts'
import { useCallback, useEffect, useState } from 'react'
import { UseGetToken } from '#lib/auth.types.ts'
import { getCorpora } from '#hooks/useCorpora/getCorpora.ts'

const corpusKey = 'corpusId'
export function useCorpus(auth: UseGetToken): CorpusQuery {
  const [corpus, setCorpus] = useState<CorpusData | undefined>(undefined)
  const [availableCorpora, setAvailableCorpora] = useState<CorpusData[]>([])
  const [defaultCorpus, setDefaultCorpus] = useState<CorpusData | undefined>(
    undefined,
  )
  const [loading, setLoading] = useState(true)

  const getToken = auth.getToken

  //TODO may be we want to rerender the fetch on corpus selector button click
  const fetchCorpora = useCallback(async () => {
    try {
      const token = await getToken()
      const { defaultCorpus, availableCorpora } = await getCorpora(token)
      const storageValue = localStorage.getItem(corpusKey)
      setCorpus(
        availableCorpora.find((corpus) => corpus.corpus === storageValue) ??
          defaultCorpus,
      )
      setAvailableCorpora(availableCorpora)
      setDefaultCorpus(defaultCorpus)
      setLoading(false)
    } catch (e: unknown) {
      //TODO
    }
  }, [getToken])

  useEffect(() => {
    void fetchCorpora()
  }, [fetchCorpora])

  useEffect(() => {
    if (typeof corpus?.corpus === 'string') {
      localStorage.setItem(corpusKey, corpus.corpus)
    }
  }, [corpus])

  const onCorpusChange = useCallback(
    (corpusId: string) => {
      const newCorpus =
        availableCorpora.find((corpus) => corpus.corpus === corpusId) ??
        defaultCorpus
      if (newCorpus) {
        setCorpus(newCorpus)
      }
    },
    [availableCorpora, defaultCorpus],
  )
  //TODO handling return values if the request fails

  return {
    selectedCorpus: corpus as CorpusData,
    availableCorpora,
    defaultCorpus: defaultCorpus as CorpusData,
    onCorpusChange,
    loading,
  }
}
