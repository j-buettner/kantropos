import { KeyboardEvent, useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Send } from 'lucide-react'
import { UseActiveDialogue } from '@/hooks'
import { cn } from '@/lib/utils'

interface AskQuestionProps {
  sendQuestion: UseActiveDialogue['sendQuestion']
}

export function AskQuestion(props: AskQuestionProps) {
  const [input, setInput] = useState('')

  function sendOnEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') {
      return
    }
    sendQuestion()
  }

  function sendQuestion() {
    void props.sendQuestion(input)
    setInput('')
  }

  return (
    <div className={cn('flex-grow max-w-2xl', 'flex gap-x-2')}>
      <Input
        type='text'
        onChange={(e) => setInput(e.target.value)}
        value={input}
        placeholder='Ask your question...'
        onKeyDown={sendOnEnter}
      />
      <Button
        className='shrink-0'
        onClick={sendQuestion}
        size='icon'
        disabled={input.length === 0}
      >
        <Send className='h-4 w-4' />
      </Button>
    </div>
  )
}
