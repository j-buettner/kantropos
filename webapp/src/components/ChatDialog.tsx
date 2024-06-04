import { Fragment } from 'react'
import { PendingAnswer } from '@/components/PendingAnswer'
import { LLMQuery } from '@/hooks/useLLMQuery'
import { AskQuestion } from '@/components/AskQuestion'
import { Separator } from '@/components/ui/Separator'

interface ChatDialogProps {
  sendQuestion: LLMQuery['sendQuestion']
  resetDialogue: LLMQuery['resetDialogue']
  dialogue: LLMQuery['dialogue']
}

export function ChatDialog(props: ChatDialogProps) {
  return (
    <Fragment>
      <div className='flex gap-x-2'>
        <AskQuestion sendQuestion={props.sendQuestion} resetDialogue={props.resetDialogue}  />
      </div>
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
                <div>{entry.answer}</div>
              )}
            </div>
          </Fragment>
        )
      })}
    </Fragment>
  )
}
