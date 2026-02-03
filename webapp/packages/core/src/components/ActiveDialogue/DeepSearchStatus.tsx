import { Fragment } from 'react'
import { LoadingSpinner } from '#components/ui/LoadingSpinner.tsx'
import { cn } from '#lib/utils.ts'
import { DeepSearchProcessState } from '#lib/deep-search.types.ts'

export function DeepSearchStatus(props: DeepSearchProcessState) {
  return (
    <Fragment>
      {props.status === 'pending' && (
        <div
          className={'grid grid-cols-[min-content,_1fr] gap-x-2 p-4 gap-y-2'}
        >
          <LoadingSpinner />
          <span>
            {props.process === 'followUps'
              ? `processing follow-up question ${props.progress.counter} of ${props.progress.total}...`
              : 'synthesizing comprehensive answer...'}
          </span>
        </div>
      )}
      {props.status === 'error' && (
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
          Something went wrong in the Deep Search process.
        </div>
      )}
    </Fragment>
  )
}
