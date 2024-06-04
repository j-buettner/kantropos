import { useCallback, useEffect, useState } from 'react'

interface DialogueEntry {
  key: string
  question: string
  answer: string | undefined
}

export interface LLMQuery {
  sendQuestion: (question: string) => Promise<void>
  dialogue: DialogueEntry[]
  resetDialogue: () => Promise<void>
}

export function useLLMQuery(): LLMQuery {
  const [dialogue, setDialogue] = useState<DialogueEntry[]>([])

  useEffect(() => {
    void resetDialogue()
  },[])


  const setAnswerForQuestion = useCallback(
    ({ question, answer }: Omit<DialogueEntry, 'key'>) => {
      setDialogue((prevDialogue) =>
        prevDialogue.map((entry) => {
          if (entry.question === question) {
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

      setDialogue((prevDialogue) => [
        { key: Date.now().toString(), question, answer: undefined },
        ...prevDialogue,
      ])

      try {
        const response = await fetch('http://localhost:8080/query', {
          method: 'POST',
          body: question,
        })
        const answer = await response.text()
        setAnswerForQuestion({ question, answer })
      } catch (e: unknown) {
        let answer = 'There was an unknown error trying to the question'
        if (e instanceof Error) {
          answer = `There was an error trying to send the question: ${e.message}`
        }

        setAnswerForQuestion({
          question,
          answer,
        })
      }
    },
    [setAnswerForQuestion],
  )

  async function resetDialogue() {
    await fetch('http://localhost:8080/reset', {
      method: 'post',
    })
    setDialogue([])
  }

  return {
    sendQuestion,
    resetDialogue,
    dialogue,
  }
}
