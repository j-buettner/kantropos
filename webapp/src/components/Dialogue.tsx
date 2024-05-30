import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Send } from 'lucide-react'
import { Fragment, KeyboardEvent, useState } from 'react'
import { PendingAnswer } from '@/components/PendingAnswer'
import { LLMQuery } from '@/hooks/useLLMQuery'

interface DialogueProps {
  sendQuestion: LLMQuery['query']
  question: LLMQuery['question']
  answer: LLMQuery['answer']
  loading: LLMQuery['loading']
}

export function Dialogue(props: DialogueProps) {
  const [input, setInput] = useState('')

  function sendOnEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') {
      return
    }
    void props.sendQuestion(input)
  }

  const questionVisible = props.question !== ''

  return (
    <Fragment>
      <div className='flex gap-x-2'>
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
      </div>
      {questionVisible && (
        <Fragment>
          <div className='font-bold'>Question: {props.question}</div>
          <div>
            <div>Answer:</div>
            {props.loading ? <PendingAnswer /> : <div>{props.answer}</div>}
          </div>
        </Fragment>
      )}
    </Fragment>
  )
}
