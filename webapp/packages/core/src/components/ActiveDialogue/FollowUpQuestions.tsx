import { Fragment, useState } from 'react'
import {
  FollowUpQuestion,
  FollowUpQuestionsState,
} from '#lib/deep-search.types.ts'
import { cn } from '#lib/utils.ts'
import { LoadingSpinner } from '#components/ui/LoadingSpinner.tsx'
import { BookSearch, Send } from 'lucide-react'
import { Checkbox } from '#components/ui/Checkbox.tsx'
import { Button } from '#components/ui/Button.tsx'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'

interface FollowUpQuestionsProps {
  state: FollowUpQuestionsState
  sendFollowUpQuestions: UseActiveDialogue['sendFollowUpQuestions']
}

export function FollowUpQuestions(props: FollowUpQuestionsProps) {
  return (
    <Fragment>
      {isPending(props.state) && (
        <div
          className={'grid grid-cols-[min-content,_1fr] gap-x-2 p-4 gap-y-2'}
        >
          <LoadingSpinner />
          <span>{props.state.payload}</span>
        </div>
      )}
      {isError(props.state) && (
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
          {props.state.payload}
        </div>
      )}
      {isSuccess(props.state) && (
        <FollowUpQuestionsBox exchangeId={props.state.exchangeId} followUpQuestions={props.state.payload} sendFollowUpQuestions={props.sendFollowUpQuestions}/>
      )}
    </Fragment>
  )
}

function FollowUpQuestionsBox(props: {
  followUpQuestions: FollowUpQuestion[]
  sendFollowUpQuestions: UseActiveDialogue['sendFollowUpQuestions']
  exchangeId: number
}) {
  const [selection, setSelection] = useState<string[]>([])

  function onCheckAll() {
    if (props.followUpQuestions.length > 0) {
      props.followUpQuestions.forEach((followUpQuestion) => {
        if (!selection.includes(followUpQuestion.question)) {
          setSelection((prev) => [...prev, followUpQuestion.question])
        }
      })
    }
  }

  function onSelectionChange(item: string) {
    if (selection.includes(item)) {
      setSelection(selection.filter((selectedItem) => selectedItem !== item))
    } else {
      setSelection((prev) => [...prev, item])
    }
  }

  return (
    <div
      className={
        'grid grid-rows-[min-content,_1fr] bg-primary/25 rounded p-4 pb-8 w-full gap-y-5 justify-items-start relative'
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
        <Fragment>
          <Button size={'sm'} onClick={onCheckAll}>
            Select all
          </Button>
          <div className={'grid grid-rows-[min-content,_1fr] gap-y-5'}>
            {props.followUpQuestions.map((question, id) => {
              return (
                <form key={'follow_up_' + id}>
                  <div className={'grid grid-cols-[min-content,_1fr]'}>
                    <Checkbox
                      id={'check_for_follow_up_' + id}
                      checked={selection.includes(question.question)}
                      onChange={() => onSelectionChange(question.question)}
                    />
                    <label
                      htmlFor={'check_for_follow_up_' + id}
                      className={
                        'grid grid-rows-[min-content,_1fr] cursor-pointer pl-2'
                      }
                    >
                      <div>{question.question}</div>
                      <div className={'italic text-muted-foreground'}>
                        ({question.justification})
                      </div>
                    </label>
                  </div>
                </form>
              )
            })}
          </div>
          <Button
            className={'gap-x-2'}
            size={'sm'}
            disabled={selection.length === 0}
            onClick={() => props.sendFollowUpQuestions(selection, props.exchangeId)}
          >
            <Send className='h-4 w-4' />
            Send Follow-up Questions
          </Button>
        </Fragment>
      )}
    </div>
  )
}

function isSuccess(
  response: FollowUpQuestionsState,
): response is { status: 'success'; payload: FollowUpQuestion[], exchangeId: number } {
  return response.status === 'success' && typeof response.payload !== 'string'
}

function isPending(
  response: FollowUpQuestionsState,
): response is { status: 'pending'; payload: string; exchangeId: number } {
  return response.status === 'pending' && typeof response.payload === 'string'
}

function isError(
  response: FollowUpQuestionsState,
): response is { status: 'error'; payload: string; exchangeId: number } {
  return response.status === 'error' && typeof response.payload === 'string'
}
