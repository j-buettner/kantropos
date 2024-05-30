import { useState } from 'react'

export interface LLMQuery {
  query: (question: string) => Promise<void>
  question: string
  answer: string
  loading: boolean
}

export function useLLMQuery() {
  const [loading, setLoading] = useState(false)
  const [answer, setAnswer] = useState<string>('')
  const [question, setQuestion] = useState('')

  async function sendQuestion(question: string) {
    if (question === '') {
      return
    }

    setQuestion(question)

    try {
      setLoading(true)
      const response = await fetch('http://localhost:8080/query', {
        method: 'POST',
        body: question,
      })
      const answer = await response.text()

      setLoading(false)
      setAnswer(answer)
    } catch (e: unknown) {
      if (e instanceof Error) {
        setAnswer(
          `There was an error trying to send the question: ${e.message}`,
        )
        return
      }
      setAnswer('There was an unknown error trying to the question')
    }
  }

  return {
    query: sendQuestion,
    question,
    answer,
    loading,
  }
}
