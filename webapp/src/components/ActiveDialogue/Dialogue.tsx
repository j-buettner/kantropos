import { cn } from '@/lib/utils'
import { Exchange } from '@/components/ActiveDialogue/Exchange'
import { ActiveDialogueState } from '@/hooks/useActiveDialogue/dialogue.types'

interface DialogueProps {
  exchanges: ActiveDialogueState['exchanges']
  newExchange: ActiveDialogueState['newExchange']
}

export function Dialogue(props: DialogueProps) {
  return (
    <div className={cn('flex flex-col-reverse items-center min-h-full')}>
      <div className='w-full max-w-2xl flex flex-col gap-y-12'>
        {props.exchanges.map((entry, index) => {
          const isLast = index === props.exchanges.length - 1
          return (
            <Exchange
              key={entry.id}
              highlight={!props.newExchange && isLast}
              entry={entry}
            />
          )
        })}
        {props.newExchange && (
          <Exchange entry={props.newExchange} highlight={true} />
        )}
      </div>
    </div>
  )
}
