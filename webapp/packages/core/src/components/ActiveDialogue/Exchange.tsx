import { cn } from '#lib/utils.ts'
import { Brain, MessageCircleQuestion } from 'lucide-react'
import { Answer } from '#components/ActiveDialogue/Answer.tsx'
import React from 'react'
import { Exchange as ExchangeEntry } from '#lib/dialogue.types.ts'
import { LoadingSpinner } from '#components/ui/LoadingSpinner.tsx'

interface ExchangeProps {
  entry: Omit<ExchangeEntry, 'id'>
  onClick?: () => void
  highlight?: boolean
}

export function Exchange(props: ExchangeProps) {
  const {
    entry: { question, answer },
  } = props
  const sharedCardStyles = 'grid grid-cols-[min-content,_1fr] gap-x-2 p-4'
  const sharedQAIconStyles = 'h-5 w-5'

  return (
    <div className={cn('grid grid-cols-1')}>
      <div
        className={cn(
          sharedCardStyles,
          'border-2 rounded',
          props.highlight && 'bg-accent border-0',
          props.onClick && !props.highlight && 'cursor-pointer',
        )}
        onClick={props.onClick}
      >
        <MessageCircleQuestion className={sharedQAIconStyles} />
        <div>{question}</div>
      </div>
      <div className={cn(sharedCardStyles, 'gap-y-2')}>
        {answer.type === 'pending' ? (
          <LoadingSpinner />
        ) : (
          <Brain className={sharedQAIconStyles} />
        )}
        <Answer answer={answer} />
      </div>
    </div>
  )
}
