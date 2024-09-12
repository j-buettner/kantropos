import { useCallback, useEffect, useState } from 'react'
import { ChatAnswer, postChat } from '@/hooks/useLLMChat/postChat'
import {
  getMetadataForAnswer,
  SourceMetadata,
  SourcesMetadata,
} from '@/hooks/useLLMChat/getMetadata'
import { useGetHeader } from '@/hooks/useLLMChat/useGetHeader'

interface DialogueEntry {
  key: string
  question: string
  answer: ChatAnswer | undefined
}

export interface Reference {
  metadata: SourceMetadata
  sourceNodes: Array<{ excerpt: string; score: number }>
}

export interface LLMQuery {
  sendQuestion: (question: string) => Promise<void>
  dialogue: DialogueEntry[]
  resetDialogue: () => Promise<void>
  references?: Reference[]
  error?: string
}

export function useLLMChat(): LLMQuery {
  const [dialogue, setDialogue] = useState<DialogueEntry[]>([])
  const [references, setReferences] = useState<Reference[] | undefined>()
  const [error, setError] = useState<string | undefined>(undefined)
  const header = useGetHeader()

  useEffect(() => {
    void resetDialogue()
  }, [])

  const setAnswerForEntry = useCallback(
    (id: DialogueEntry['key'], answer: ChatAnswer) => {
      setDialogue((prevDialogue) =>
        prevDialogue.map((entry) => {
          if (entry.key === id) {
            return {
              ...entry,
              answer,
            }
          }
          return entry
        }),
      )
    },
    [],
  )

  const sendQuestion = useCallback(
    async (question: string) => {
      if (question === '') {
        return
      }

      const newEntry: DialogueEntry = {
        key: Date.now().toString(),
        question,
        answer: undefined,
      }

      setError(undefined)
      setReferences(undefined)
      setDialogue((prevDialogue) => [...prevDialogue, newEntry])

      try {
        const answer = await postChat(question, header)
        const sourcesMetadata = await getMetadataForAnswer(answer, header)
        const answerReferences = mapAnswerWithMetadata(answer, sourcesMetadata)

        setAnswerForEntry(newEntry.key, answer)
        setReferences(answerReferences)
      } catch (e: unknown) {
        let errorMessage =
          'There was an unknown error for the request. Is the LLM available?'
        if (e instanceof Error) {
          errorMessage = `There was an error trying to send the question: ${e.message}. Is the LLM available?`
        }
        setDialogue(dialogue)
        setError(errorMessage)
      }
    },
    [dialogue, setAnswerForEntry],
  )

  async function resetDialogue() {
    try {
      await fetch('http://localhost:8080/chat/reset', {
        headers: header,
        method: 'post',
      })
      setError(undefined)
    } catch (e) {
      setError('Could not reset. Is the LLM available?')
    } finally {
      setDialogue([])
      setReferences(undefined)
    }
  }

  return {
    sendQuestion,
    resetDialogue,
    dialogue,
    references,
    error,
  }
}

function mapAnswerWithMetadata(
  answer: ChatAnswer,
  metadata: SourcesMetadata,
): Reference[] {
  return answer.sourceNodes.reduce<Reference[]>((result, sourceNode) => {
    const referenceSourceNode = {
      excerpt: sourceNode.excerpt,
      score: sourceNode.score,
    }

    const lastReference = result[result.length - 1]
    const addToPrevious = lastReference?.metadata.key === sourceNode.metadataKey
    if (addToPrevious) {
      lastReference.sourceNodes.push(referenceSourceNode)
      return result
    }

    const sourceMetadata = metadata[sourceNode.metadataKey]
    if (sourceMetadata !== undefined) {
      result.push({
        metadata: sourceMetadata,
        sourceNodes: [referenceSourceNode],
      })
      return result
    }
    return result
  }, [])
}
