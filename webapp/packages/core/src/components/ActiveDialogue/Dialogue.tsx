import { cn } from '#lib/utils.ts'
import { Exchange } from '#components/ActiveDialogue/Exchange.tsx'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'
import { ActiveDialogueState } from '#hooks/useActiveDialogue/activeDialogueReducer.ts'
import { Fragment } from 'react'
import { FollowUpQuestions } from '#components/ActiveDialogue/FollowUpQuestions.tsx'
import { SynthesizedAnswer } from '#components/ActiveDialogue/SynthesizedAnswer.tsx'
import { DeepSearchStatus } from '#components/ActiveDialogue/DeepSearchStatus.tsx'
import { ErrorAlert } from '#components/ui/ErrorAlert.tsx'

interface DialogueProps {
  fetchReferencesForExchange: UseActiveDialogue['fetchReferencesForExchange']
  exchanges: ActiveDialogueState['exchanges']
  newExchange: ActiveDialogueState['newExchange']
  selectedExchangeId?: ActiveDialogueState['exchanges'][number]['id']
  deepSearch: ActiveDialogueState['deepSearch']
  getFollowUpQuestions: UseActiveDialogue['getFollowUpQuestions']
  sendFollowUpQuestions: UseActiveDialogue['sendFollowUpQuestions']
  error?: ActiveDialogueState['error']
}

export function Dialogue(props: DialogueProps) {
  return (
    <div className={cn('flex flex-col-reverse items-center min-h-full')}>
      <div className='w-full max-w-2xl flex flex-col gap-y-12'>
        {props.exchanges.map((entry, id) => {
          const highlight = props.selectedExchangeId === entry.id
          return (
            <Fragment key={entry.id}>
              <Exchange
                highlight={highlight}
                showDeepSearchButton={
                  id === props.exchanges.length - 1 &&
                  !props.newExchange &&
                  !entry.deepSearch
                }
                enableDeepSearch={
                  !props.deepSearch ||
                  props.deepSearch?.followUpQuestionsState?.status === 'error'
                }
                entry={entry}
                onClick={() =>
                  !highlight &&
                  props.fetchReferencesForExchange(entry.id, entry.corpora)
                }
                onDeepSearchClick={() => props.getFollowUpQuestions(entry.id)}
              />
              {entry.deepSearch && (
                <Fragment>
                  {entry.deepSearch.followUps.map((followUp, id) => {
                    const highlight = props.selectedExchangeId === followUp.id
                    return (
                      <Exchange
                        key={followUp.id}
                        highlight={highlight}
                        entry={followUp}
                        onClick={() =>
                          !highlight &&
                          props.fetchReferencesForExchange(
                            followUp.id,
                            followUp.corpora,
                          )
                        }
                        followUpCount={`${id + 1} of ${entry.deepSearch?.totalNumberOfFollowUps}`}
                      />
                    )
                  })}
                  {entry.deepSearch.synthesizedAnswer && (
                    <SynthesizedAnswer
                      content={entry.deepSearch.synthesizedAnswer}
                    />
                  )}
                </Fragment>
              )}
            </Fragment>
          )
        })}
        {props.deepSearch?.deepSearchProcessState && (
          <DeepSearchStatus {...props.deepSearch.deepSearchProcessState} />
        )}
        {props.newExchange && (
          <Exchange entry={props.newExchange} highlight={true} />
        )}
        {props.deepSearch?.followUpQuestionsState && (
          <FollowUpQuestions
            state={props.deepSearch.followUpQuestionsState}
            sendFollowUpQuestions={props.sendFollowUpQuestions}
          />
        )}
        {props.error && <ErrorAlert message={props.error} />}
      </div>
    </div>
  )
}
