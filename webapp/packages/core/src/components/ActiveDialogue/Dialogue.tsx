import { cn } from '#lib/utils.ts'
import { Exchange } from '#components/ActiveDialogue/Exchange.tsx'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'
import { ActiveDialogueState } from '#hooks/useActiveDialogue/activeDialogueReducer.ts'
import React from 'react'
import { FollowUpQuestions } from '#components/ActiveDialogue/FollowUpQuestions.tsx'

interface DialogueProps {
  fetchReferencesForExchange: UseActiveDialogue['fetchReferencesForExchange']
  exchanges: ActiveDialogueState['exchanges']
  newExchange: ActiveDialogueState['newExchange']
  selectedExchangeId?: ActiveDialogueState['exchanges'][number]['id']
  deepSearch: ActiveDialogueState['deepSearch']
  getFollowUpQuestions: UseActiveDialogue['getFollowUpQuestions']
}

export function Dialogue(props: DialogueProps) {
  return (
    <div className={cn('flex flex-col-reverse items-center min-h-full')}>
      <div className='w-full max-w-2xl flex flex-col gap-y-12'>
        {props.exchanges.map((entry, id) => {
          const highlight = props.selectedExchangeId === entry.id
          return (
            <Exchange
              key={entry.id}
              highlight={highlight}
              showDeepSearchButton={
                id === props.exchanges.length - 1 && !props.newExchange
              }
              enableDeepSearch={
                !props.deepSearch || props.deepSearch.status === 'error'
              }
              entry={entry}
              onClick={() =>
                !highlight &&
                props.fetchReferencesForExchange(entry.id, entry.corpora)
              }
              onDeepSearchClick={() => props.getFollowUpQuestions(entry.id)}
            />
          )
        })}
        {props.newExchange && (
          <Exchange entry={props.newExchange} highlight={true} />
        )}
        {props.deepSearch && (
          <FollowUpQuestions deepSearch={props.deepSearch} />
        )}
      </div>
    </div>
  )
}
