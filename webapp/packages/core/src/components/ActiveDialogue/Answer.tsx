import { cn } from '#lib/utils.ts'
import { Fragment } from 'react'
import { BookSearch, Copy } from 'lucide-react'
import { ExchangeAnswer } from '#lib/dialogue.types.ts'
import { Markdown } from '#components/shared/Markdown.tsx'

interface AnswerProps {
  answer: ExchangeAnswer
  showDeepSearchButton?: boolean
  enableDeepSearch?: boolean
  onDeepSearchClick?: () => void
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
            showDeepSearchButton={props.showDeepSearchButton}
            enableDeepSearch={props.enableDeepSearch}
            onDeepSearchClick={props.onDeepSearchClick}
            className='col-start-2 flex gap-x-4'
          />
        </Fragment>
      )
  }
}

interface AnswerActionsProps {
  answer: string
  showDeepSearchButton?: boolean
  enableDeepSearch?: boolean
  onDeepSearchClick?: () => void
  className?: string
}

function AnswerActions(props: AnswerActionsProps) {
  const sharedActionIconStyles = cn('h-4 w-4')

  function copyToClipboard(value: string) {
    void navigator.clipboard.writeText(value)
  }

  return (
    <div className={cn(props.className, 'h-6 items-center')}>
      <Copy
        className={cn(sharedActionIconStyles, 'cursor-pointer')}
        onClick={() => copyToClipboard(props.answer)}
      />
      {props.showDeepSearchButton && (
        <button
          onClick={props.onDeepSearchClick}
          className={cn(
            'h-6 flex flex-row gap-x-2 items-center px-2',
            !props.enableDeepSearch && 'text-muted ',
          )}
          disabled={!props.enableDeepSearch}
        >
          <BookSearch className={sharedActionIconStyles} />
          <div className={'text-xs'}>Deep Search</div>
        </button>
      )}
    </div>
  )
}
