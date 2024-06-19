import { useCallback, useEffect, useState } from 'react'

interface Answer {
  response: string
  sourceNodes: Array<{
    metadataKey: string
    excerpt: string
  }>
}

interface Reference {
  paperAbstract?: string
  title?: string
  authors?: string[]
  publicationYear?: number
  excerpt?: string
}

interface DialogueEntry {
  key: string
  question: string
  answer: Answer | undefined
}

interface QueryReponse {
  response: string
  source_nodes: Array<{
    node: {
      metadata: {
        filename: string
      }
      text: string
    }
  }>
}

export interface LLMQuery {
  sendQuestion: (question: string) => Promise<void>
  dialogue: DialogueEntry[]
  resetDialogue: () => Promise<void>
  reference?: Reference
  error?: string
}

export function useLLMQuery(): LLMQuery {
  const [dialogue, setDialogue] = useState<DialogueEntry[]>([])
  const [reference, setReference] = useState<Reference | undefined>()
  const [error, setError] = useState<string | undefined>(undefined)

  useEffect(() => {
    void resetDialogue()
  }, [])

  const setAnswerForEntry = useCallback(
    (id: DialogueEntry['key'], answer: Answer) => {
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

      setError(undefined)
      setReference(undefined)

      const newEntry: DialogueEntry = {
        key: Date.now().toString(),
        question,
        answer: undefined,
      }

      setDialogue((prevDialogue) => [...prevDialogue, newEntry])

      try {
        const queryResponse = await fetch('http://localhost:8080/chat', {
          method: 'POST',
          body: question,
        })
        const query: QueryReponse = await queryResponse.json()
        const sourceNodes = query.source_nodes.map((source) => ({
          metadataKey: source.node.metadata.filename.substring(0, 8),
          excerpt: source.node.text,
        }))

        const sourceNode = sourceNodes[0]
        if (sourceNode) {
          const metadataResponse = await fetch(
            `http://localhost:8080/metadata/${sourceNode.metadataKey}`,
          )
          const metadata = await metadataResponse.json()

          setReference({ ...metadata, excerpt: sourceNode.excerpt })
        }

        setAnswerForEntry(newEntry.key, {
          response: query.response,
          sourceNodes,
        })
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
        method: 'post',
      })
      setError(undefined)
    } catch (e) {
      setError('Could not reset. Is the LLM available?')
    } finally {
      setDialogue([])
      setReference(undefined)
    }
  }

  return {
    sendQuestion,
    resetDialogue,
    dialogue,
    reference: reference,
    error,
  }
}
