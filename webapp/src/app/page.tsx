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
    const response = await fetch('http://localhost:8080/test', {
      method: 'POST',
      body: JSON.stringify({
        query: question,
      }),
    })
    const comments = await response.json()
    const comment = comments[Math.floor(Math.random() * comments.length)]

    setQuestion(question)
    setOutput(comment.body)
  }

  return (
    <main className='flex flex-col gap-y-2 w-full max-w-2xl p-4'>
      <div className='flex gap-x-2'>
        <Input ref={inputRef} type='text' placeholder='Ask your questsion...' />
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
