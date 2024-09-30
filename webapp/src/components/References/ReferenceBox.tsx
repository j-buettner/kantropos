import { cn } from '@/lib/utils'
import { ShowMore } from '@/components/References/ShowMore'
import { ReferenceDialogContent } from '@/components/References/ReferenceModal'
import { Excerpt } from '@/components/References/Excerpt'
import { Reference } from '@/hooks/useActiveDialogue/dialogue.types'

interface ReferenceProps {
  reference: Reference
  showReferenceDialog: (content: ReferenceDialogContent) => void
}

export function ReferenceBox(props: ReferenceProps) {
  const { reference, showReferenceDialog } = props

  const headline = getHeadline(reference.title, reference.publicationYear)
  const authors = reference.authors?.join('; ')
  const { paperAbstract } = reference

  return (
    <div
      className={cn(
        'p-4 border-2 border-dashed bg-card',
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
      <div>
        {paperAbstract && (
          <ShowMore
            label='Show abstract'
            onClick={() =>
              showReferenceDialog({
                title: `Abstract for: ${headline}`,
                body: paperAbstract,
              })
            }
          />
        )}
      </div>
      <div className='flex flex-col gap-y-2'>
        {reference.sourceNodes.map((sourceNode) => (
          <Excerpt
            key={`${headline}-${sourceNode.score}`}
            headline={headline}
            excerpt={sourceNode.excerpt}
            score={sourceNode.score}
            showReferenceDialog={showReferenceDialog}
          />
        ))}
      </div>
      {authors && <div className='italic'>{authors}</div>}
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
