import { Fragment, KeyboardEvent, useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { RotateCcw, Send } from 'lucide-react'
import { LLMQuery } from '@/hooks/useLLMQuery'

interface AskQuestionProps {
  sendQuestion: LLMQuery['sendQuestion']
  resetDialogue: LLMQuery['resetDialogue']
}

export function AskQuestion(props: AskQuestionProps) {
  const [input, setInput] = useState('')

  function sendOnEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') {
      return
    }
    void props.sendQuestion(input)
  }
  return (
    <Fragment>
      <Input
        type='text'
        onChange={(e) => setInput(e.target.value)}
        value={input}
        placeholder='Ask your question...'
        onKeyDown={sendOnEnter}
      />
      <Button onClick={() => props.sendQuestion(input)} size='icon'>
        <Send className='h-4 w-4' />
      </Button>
      <Button onClick={() => props.resetDialogue()} size='icon'>
        <RotateCcw className='h-4 w-4' />
      </Button>
    </Fragment>
  )
}
