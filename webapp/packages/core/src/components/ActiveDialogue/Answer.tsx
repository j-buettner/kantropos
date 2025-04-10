import { cn } from '#lib/utils.ts'
import { Fragment } from 'react'
import { Copy, RotateCw, ThumbsDown, ThumbsUp } from 'lucide-react'
import { ExchangeAnswer } from '#lib/dialogue.types.ts'
import { Markdown } from '#components/shared/Markdown.tsx'

interface AnswerProps {
  answer: ExchangeAnswer
}

export function Answer(props: AnswerProps) {
  switch (props.answer.type) {
    case 'pending':
      return <Markdown content='processing your question...' />
    case 'error':
      return (
        <div
          className={cn([
            'bg-red-50',
            'rounded',
            'px-2',
            'border',
            'border-red-800',
            'text-red-800',
          ])}
        >
          {props.answer.value}
        </div>
      )
    case 'response':
      return (
        <Fragment>
          <Markdown content={props.answer.value} />
          <AnswerActions
            answer={props.answer.value}
            className='col-start-2 flex gap-x-4'
          />
        </Fragment>
      )
  }
}

interface AnswerActionsProps {
  answer: string
  className?: string
}

function AnswerActions(props: AnswerActionsProps) {
  const sharedActionIconStyles = cn('h-4 w-4 cursor-pointer')

  function copyToClipboard(value: string) {
    void navigator.clipboard.writeText(value)
  }

  return (
    <div className={cn(props.className)}>
      <Copy
        className={sharedActionIconStyles}
        onClick={() => copyToClipboard(props.answer)}
      />
      <RotateCw className={cn(sharedActionIconStyles, 'cursor-no-drop')} />
      <ThumbsUp className={cn(sharedActionIconStyles, 'cursor-no-drop')} />
      <ThumbsDown className={cn(sharedActionIconStyles, 'cursor-no-drop')} />
    </div>
  )
}
