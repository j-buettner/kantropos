import { KeyboardEvent, useState } from 'react'
import { Input } from '#components/ui/Input.tsx'
import { Button } from '#components/ui/Button.tsx'
import { Download, Send } from 'lucide-react'
import { cn, iconPrefixSize } from '#lib/utils.ts'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'
import { DialogTrigger } from '#components/ui/Dialog.tsx'
import { CorpusQuery } from '#lib/corpus.types.ts'

interface AskQuestionProps {
  sendQuestion: UseActiveDialogue['sendQuestion']
  selectedCorpus: CorpusQuery['selectedCorpus']
  downloadDialogue: UseActiveDialogue['downloadDialogue']
  dialogueId: UseActiveDialogue['state']['dialogueId']
  disableInteraction: boolean
  onOpenCorpusSelector: CorpusQuery['fetchAvailableCorpora']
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
    <div className={cn('flex-grow flex-col max-w-2xl', 'flex gap-y-2')}>
      <div className={cn('w-inherit flex gap-x-2')}>
        <Input
          type='text'
          onChange={(e) => setInput(e.target.value)}
          value={input}
          placeholder='Ask your question...'
          onKeyDown={sendOnEnter}
          disabled={props.disableInteraction ||!props.selectedCorpus}
        />
        <Button
          className='shrink-0'
          onClick={sendQuestion}
          size='icon'
          disabled={
            input.length === 0 ||
            props.disableInteraction
          }
        >
          <Send className='h-4 w-4' />
        </Button>
      </div>
      <div className={'flex flex-row justify-between'}>
          <DialogTrigger asChild>
            <Button
              disabled={props.disableInteraction}
              onClick={props.onOpenCorpusSelector}
            >
              Corpus: {props.selectedCorpus?.displayName ?? "???"}
            </Button>
          </DialogTrigger>
        <Button
          onClick={props.downloadDialogue}
          disabled={props.dialogueId === undefined || props.disableInteraction}
        >
          <Download className={iconPrefixSize('base')} />
          Export as PDF
        </Button>
      </div>
    </div>
  )
}
