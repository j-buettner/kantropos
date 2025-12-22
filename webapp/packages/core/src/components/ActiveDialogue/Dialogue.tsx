import { cn } from '#lib/utils.ts'
import { Exchange } from '#components/ActiveDialogue/Exchange.tsx'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'
import { ActiveDialogueState } from '#hooks/useActiveDialogue/activeDialogueReducer.ts'

interface DialogueProps {
  fetchReferencesForExchange: UseActiveDialogue['fetchReferencesForExchange']
  exchanges: ActiveDialogueState['exchanges']
  newExchange: ActiveDialogueState['newExchange']
  selectedExchangeId?: ActiveDialogueState['exchanges'][number]['id']
}

export function Dialogue(props: DialogueProps) {
  return (
    <div className={cn('flex flex-col-reverse items-center min-h-full')}>
      <div className='w-full max-w-2xl flex flex-col gap-y-12'>
        {props.exchanges.map((entry) => {
          const highlight = props.selectedExchangeId === entry.id
          return (
            <Exchange
              key={entry.id}
              highlight={highlight}
              entry={entry}
              onClick={() =>
                !highlight &&
                props.fetchReferencesForExchange(entry.id, entry.corpora)
              }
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
