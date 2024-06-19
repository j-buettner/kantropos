import { LLMQuery } from '@/hooks/useLLMQuery'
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

interface DialogueEntryProps {
  entry: LLMQuery['dialogue'][number]
  highlight?: boolean
}

export function DialogueEntry(props: DialogueEntryProps) {
  const { entry } = props
  const sharedCardStyles = 'grid grid-cols-[min-content,_1fr] gap-x-2 p-4'
  const sharedQAIconStyles = 'h-5 w-5 mt-[1px]'
  const sharedActionIconStyles = 'h-4 w-4'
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
        <span>{entry.question}</span>
      </div>
      <div className={cn(sharedCardStyles)}>
        <Brain className={sharedQAIconStyles} />
        <span>
          {entry.answer === undefined ? (
            <PendingAnswer />
          ) : (
            <Fragment>
              <div
                className='mb-2'
                dangerouslySetInnerHTML={{
                  __html: entry.answer.response.replaceAll('\n', '<br>'),
                }}
              />
              <div className='flex gap-x-4'>
                <Copy className={sharedActionIconStyles} />
                <RotateCw className={sharedActionIconStyles} />
                <ThumbsUp className={sharedActionIconStyles} />
                <ThumbsDown className={sharedActionIconStyles} />
              </div>
            </Fragment>
          )}
        </span>
      </div>
    </div>
  )
}
