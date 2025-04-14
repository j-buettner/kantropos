import { DialogTrigger } from '#components/ui/Dialog.tsx'
import { Button } from '#components/ui/Button.tsx'
import { cn } from '#lib/utils.ts'

interface ShowAllProps {
  onClick: () => void
  label: string
  className?: string
}

export function ShowMore(props: ShowAllProps) {
  return (
    <DialogTrigger asChild>
      <Button
        className={cn('text-xs text-primary p-2 h-6', props.className)}
        variant='ghost'
        onClick={props.onClick}
      >
        [{props.label}]
      </Button>
    </DialogTrigger>
  )
}
