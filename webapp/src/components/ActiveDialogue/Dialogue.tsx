import { cn } from '@/lib/utils'
import { Exchange } from '@/components/ActiveDialogue/Exchange'
import { ActiveDialogueState } from '@/hooks/useActiveDialogue/dialogue.types'

interface DialogueProps {
  exchanges: ActiveDialogueState['exchanges']
  newExchange: ActiveDialogueState['newExchange']
  selectedExchangeId?: ActiveDialogueState['exchanges'][number]['id']
}

export function Dialogue(props: DialogueProps) {
  return (
    <div className={cn('flex flex-col-reverse items-center min-h-full')}>
      <div className='w-full max-w-2xl flex flex-col gap-y-12'>
        {props.exchanges.map((entry) => {
          return (
            <Exchange
              key={entry.id}
              highlight={props.selectedExchangeId === entry.id}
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
