import { LLMQuery } from '@/hooks'
import { cn } from '@/lib/utils'
import {
  Brain,
  Copy,
  MessageCircleQuestion,
  RotateCw,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { PendingAnswer } from '@/components/ChatDialogue/PendingAnswer'
import { Fragment } from 'react'
import { marked } from 'marked'

interface DialogueEntryProps {
  entry: LLMQuery['dialogue'][number]
  highlight?: boolean
}

export function DialogueEntry(props: DialogueEntryProps) {
  const {
    entry: { question, answer },
  } = props
  const sharedCardStyles = 'grid grid-cols-[min-content,_1fr] gap-x-2 p-4'
  const sharedQAIconStyles = 'h-5 w-5'
  const sharedActionIconStyles = cn('h-4 w-4 cursor-pointer')

  function copyToClipboard(value: string) {
    void navigator.clipboard.writeText(value)
  }

  return (
    <div className={cn('grid grid-cols-1')}>
      <div
        className={cn(
          'border-2 rounded',
          sharedCardStyles,
          props.highlight && 'bg-accent border-0',
        )}
      >
        <MessageCircleQuestion className={sharedQAIconStyles} />
        <div>{question}</div>
      </div>
      <div className={cn(sharedCardStyles, 'gap-y-2')}>
        <Brain className={sharedQAIconStyles} />
        {answer === undefined ? (
          <PendingAnswer />
        ) : (
          <Fragment>
            <div>
              <div
                className='prose dark:prose-invert prose-stone'
                dangerouslySetInnerHTML={{
                  __html: marked.parse(answer.value),
                }}
              />
            </div>
            <div className='col-start-2 flex gap-x-4'>
              <Copy
                className={sharedActionIconStyles}
                onClick={() => copyToClipboard(answer.value)}
              />
              <RotateCw
                className={cn(sharedActionIconStyles, 'cursor-no-drop')}
              />
              <ThumbsUp
                className={cn(sharedActionIconStyles, 'cursor-no-drop')}
              />
              <ThumbsDown
                className={cn(sharedActionIconStyles, 'cursor-no-drop')}
              />
            </div>
          </Fragment>
        )}
      </div>
    </div>
  )
}
