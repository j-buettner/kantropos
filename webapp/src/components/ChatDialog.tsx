import { Fragment } from 'react'
import { PendingAnswer } from '@/components/PendingAnswer'
import { LLMQuery } from '@/hooks/useLLMQuery'
import { AskQuestion } from '@/components/AskQuestion'
import { Separator } from '@/components/ui/Separator'
import { Small } from '@/components/ui/Typography'

interface ChatDialogProps {
  sendQuestion: LLMQuery['sendQuestion']
  resetDialogue: LLMQuery['resetDialogue']
  dialogue: LLMQuery['dialogue']
  error: LLMQuery['error']
}

export function ChatDialog(props: ChatDialogProps) {
  return (
    <Fragment>
      <div className='flex gap-x-2'>
        <AskQuestion
          sendQuestion={props.sendQuestion}
          resetDialogue={props.resetDialogue}
        />
      </div>
      {props.error !== undefined && (
        <Small className='font-semibold text-red-800'>{props.error}</Small>
      )}
      {props.dialogue.map((entry, index) => {
        return (
          <Fragment key={entry.key}>
            {index > 0 && <Separator />}
            <div className='font-bold'>Question: {entry.question}</div>
            <div>
              <div>Answer:</div>
              {entry.answer === undefined ? (
                <PendingAnswer />
              ) : (
                <Fragment>
                  <div className='mb-2'>{entry.answer.response}</div>
                  <Small>Sources: {entry.answer.sourceNodes.join(', ')}</Small>
                </Fragment>
              )}
            </div>
          </Fragment>
        )
      })}
    </Fragment>
  )
}
