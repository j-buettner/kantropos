import { useDialoguesHistory } from '@/hooks/useDialogueHistory/useDialoguesHistory'
import { DialoguesResponse } from '@/lib/dialogue.types'
import { cn, urlForDialogueId } from '@/lib/utils'
import { usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { UseActiveDialogue } from '@/hooks'
import { Fragment } from 'react'

interface DialogueHistoryProps {
  refetchHistory: UseActiveDialogue['state']['refetchHistory']
}

export function DialogueHistory(props: DialogueHistoryProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentDialogueId = searchParams.get('did')
  const dialoguesHistory = useDialoguesHistory(props.refetchHistory)

  return (
    <div className='flex flex-col gap-2'>
      {dialoguesHistory.map((entry) => {
        const entryFormatted = formatHistoryEntry(entry)
        const isActiveDialogue = entry.dialogueId === currentDialogueId
        const body = (
          <Fragment>
            <span className='italic text-xs'>{entryFormatted.date}</span>
            <span>&quot;{entryFormatted.title}&quot;</span>
          </Fragment>
        )
        const sharedClassnames = cn(['flex flex-col', 'p-2 rounded-md'])
        return (
          <Fragment key={entry.dialogueId}>
            {isActiveDialogue ? (
              <div className={cn(sharedClassnames, 'bg-white/50')}>{body}</div>
            ) : (
              <Link
                className={cn(sharedClassnames, [
                  'transition duration-300',
                  'cursor-pointer hover:bg-accent',
                ])}
                href={urlForDialogueId(
                  pathname,
                  entry.dialogueId,
                  searchParams,
                )}
                prefetch={false}
              >
                {body}
              </Link>
            )}
          </Fragment>
        )
      })}
    </div>
  )
}

function formatHistoryEntry(
  entry: DialoguesResponse[number],
  truncatedLength = 33,
) {
  const truncatedTitle = entry.title.substring(0, truncatedLength)
  const titlePostfix = entry.title.length > truncatedLength ? '...' : ''
  return {
    title: `${truncatedTitle}${titlePostfix}`,
    date: new Date(entry.createdDate).toLocaleString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hourCycle: 'h24',
      hour: '2-digit',
      minute: '2-digit',
    }),
  }
}
