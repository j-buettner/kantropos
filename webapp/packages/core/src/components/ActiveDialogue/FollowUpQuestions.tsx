import { Fragment } from 'react'
import { DeepSearchResponse, FollowUpQuestion } from '#lib/deep-search.types.ts'
import { cn } from '#lib/utils.ts'
import { LoadingSpinner } from '#components/ui/LoadingSpinner.tsx'
import { BookSearch } from 'lucide-react'
import { ActiveDialogueState } from '#hooks/useActiveDialogue/activeDialogueReducer.ts'

interface FollowUpQuestionsProps {
  deepSearch: ActiveDialogueState['deepSearch']
}

export function FollowUpQuestions(props: FollowUpQuestionsProps) {
  return (
    <Fragment>
      {isPending(props.deepSearch) && (
        <div
          className={'grid grid-cols-[min-content,_1fr] gap-x-2 p-4 gap-y-2'}
        >
          <LoadingSpinner />
          <span>{props.deepSearch.payload}</span>
        </div>
      )}
      {isError(props.deepSearch) && (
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
          {props.deepSearch.payload}
        </div>
      )}
      {isSuccess(props.deepSearch) && (
        <FollowUpQuestionsBox followUpQuestions={props.deepSearch.payload} />
      )}
    </Fragment>
  )
}

function FollowUpQuestionsBox(props: {
  followUpQuestions: FollowUpQuestion[]
}) {
  return (
    <div
      className={
        'grid grid-rows-[min-content,_1fr] bg-primary/25 rounded p-4 pb-8 w-full gap-y-5'
      }
    >
      <div className={'grid grid-cols-[min-content,_1fr] gap-x-2 items-center'}>
        <BookSearch className={'h-5 w-5'} />{' '}
        <span className={'font-semibold'}>
          Deep Search - Follow-up Questions
        </span>
      </div>
      {props.followUpQuestions.length === 0 ? (
        <div className={'pl-7'}>
          No meaningful follow-up questions were found.
        </div>
      ) : (
        <div className={'grid grid-rows-[min-content,_1fr] gap-y-5 pl-7'}>
          {props.followUpQuestions.map((question, id) => {
            return (
              <div
                key={'follow_up_' + id}
                className={'grid grid-rows-[min-content,_1fr]'}
              >
                <div>{question.question}</div>
                <div className={'italic text-muted-foreground'}>
                  ({question.justification})
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function isSuccess(
  response?: DeepSearchResponse,
): response is { status: 'success'; payload: FollowUpQuestion[] } {
  return response?.status === 'success' && typeof response.payload !== 'string'
}

function isPending(
  response?: DeepSearchResponse,
): response is { status: 'pending'; payload: string } {
  return response?.status === 'pending' && typeof response.payload === 'string'
}

function isError(
  response?: DeepSearchResponse,
): response is { status: 'error'; payload: string } {
  return response?.status === 'error' && typeof response.payload === 'string'
}
