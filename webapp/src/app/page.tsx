'use client'

import { Button } from '@/components/ui/button'
import { Send } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useRef, useState } from 'react'

export default function Home() {
  const [question, setQuestion] = useState('')
  const [output, setOutput] = useState<string>('')
  const inputRef = useRef<HTMLInputElement>(null)

  async function sendQuestion() {
    const question = inputRef.current?.value ?? ''
    try {
      const response = await fetch('http://localhost:8080/query', {
        method: 'POST',
        body: question
      })
      const answer = await response.text()

      setQuestion(question)
      setOutput(answer)
    } catch(e: unknown) {
      if(e instanceof Error) {
        setOutput(`There was an error trying to send the question: ${e.message}`)
        return
      }
      setOutput('There was an unknown error trying to the question')
    }
  }

  return (
    <main className='flex flex-col gap-y-2 w-full max-w-2xl p-4'>
      <div className='flex gap-x-2'>
        <Input ref={inputRef} type='text' placeholder='Ask your question...' />
        <Button onClick={sendQuestion} size='icon'>
          <Send className='h-4 w-4' />
        </Button>
      </div>
      <div className='font-bold'>Question: {question}</div>
      <div>
        Output:
        <br />
        {output}
      </div>
    </main>
  )
}
