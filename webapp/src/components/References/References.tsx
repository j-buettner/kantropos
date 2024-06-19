import { H2 } from '@/components/ui/Typography'
import { LLMQuery } from '@/hooks/useLLMQuery'
import { cn } from '@/lib/utils'
import { Info } from 'lucide-react'
import {
  ReferenceDialogContent,
  ReferenceModal,
} from '@/components/References/ReferenceModal'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DialogTrigger } from '@/components/ui/Dialog'

interface ReferencesProps {
  reference?: LLMQuery['reference']
}

export function References(props: ReferencesProps) {
  const [modalContent, setModalContent] = useState<
    ReferenceDialogContent | undefined
  >()
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  if (props.reference === undefined) {
    return null
  }

  const { title, publicationYear, authors, paperAbstract, excerpt } =
    props.reference
  const headline = getHeadline(title, publicationYear)

  return (
    <div
      ref={setContainer}
      className='flex flex-col gap-4 h-full max-h-full overflow-auto p-5 xl:p-8 contain-paint'
    >
      <ReferenceModal container={container} content={modalContent}>
        <H2 className='flex items-center py-2 px-4 rounded bg-accent text-base font-bold'>
          <Info className='w-6 h-6 mr-2' />
          References
        </H2>
        <div
          className={cn(
            'p-4 border-2 border-dashed',
            'flex flex-col gap-y-4',
            'text-sm font-normal',
          )}
        >
          {headline && (
            <div
              className='font-bold'
              dangerouslySetInnerHTML={{ __html: headline }}
            />
          )}
          {excerpt && (
            <div>
              <div className='font-bold'>Excerpt</div>
              <div
                className='border-l-2 pl-2'
                dangerouslySetInnerHTML={{
                  __html: `${excerpt.replaceAll('\n', ' ').substring(0, 200)}...`,
                }}
              />
            </div>
          )}
          {authors && <div className='italic'>{authors.join('; ')}</div>}
          <div>
            {paperAbstract && (
              <ShowMore
                label='Show abstract'
                onClick={() =>
                  setModalContent({
                    title: `Abstract for: ${headline}`,
                    body: paperAbstract,
                  })
                }
              />
            )}
            {excerpt && (
              <ShowMore
                label='Show full excerpt'
                onClick={() =>
                  setModalContent({
                    title: `Excerpt from: ${headline}`,
                    body: excerpt,
                  })
                }
              />
            )}
          </div>
        </div>
      </ReferenceModal>
    </div>
  )
}

function getHeadline(title?: string, year?: number): string | undefined {
  title = title ?? 'Unknown title'
  if (year === undefined) {
    return title
  }
  return `${title} (${year})`
}

interface ShowAllProps {
  onClick: () => void
  label: string
}

function ShowMore(props: ShowAllProps) {
  return (
    <DialogTrigger asChild>
      <Button
        className='text-xs text-primary p-2 h-6'
        variant='ghost'
        onClick={props.onClick}
      >
        [{props.label}]
      </Button>
    </DialogTrigger>
  )
}
