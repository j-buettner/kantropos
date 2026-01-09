import { Button } from '#components/ui/Button.tsx'
import { cn } from '#lib/utils.ts'
import { forwardRef } from 'react'

export interface InlineButtonProps {
  onClick: () => void
  label: string
  className?: string
  title?: string
}

export const InlineButton = forwardRef<HTMLButtonElement, InlineButtonProps>(
  (props, ref) => {
    return (
      <Button
        ref={ref}
        className={cn('text-xs text-primary p-2 h-6', props.className)}
        variant='ghost'
        onClick={props.onClick}
        title={props.title}
      >
        [{props.label}]
      </Button>
    )
  },
)

InlineButton.displayName = 'InlineButton'
