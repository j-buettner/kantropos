import { ReferenceDialogContent } from '@/components/References/ReferenceModal'
import { ShowMore } from '@/components/References/ShowMore'
import { marked } from 'marked'

interface ExcerptProps {
  headline?: string
  excerpt: string
  score: number
  showReferenceDialog: (content: ReferenceDialogContent) => void
}

export function Excerpt(props: ExcerptProps) {
  const { headline, score, showReferenceDialog } = props
  const excerpt = props.excerpt
  const excerptTruncated = `${excerpt.substring(0, 300)}...`

  return (
    <div className='flex flex-col gap-y-1 bg-background p-2'>
      <div className='flex gap-x-2 items-center'>
        <span className='font-semibold'>Excerpt</span>
        <span className='text-primary/50'>|</span>

        <ShowMore
          label='Show full'
          className='px-1'
          onClick={() =>
            showReferenceDialog({
              title: `Excerpt from: ${headline}`,
              body: marked.parse(excerpt) as string,
            })
          }
        />
        <span className='text-primary/50'>|</span>
        <span className='bg-secondary rounded p-0.5 px-1 text-xs text-muted-foreground'>
          {score.toPrecision(4)}
        </span>
      </div>
      <div
        dangerouslySetInnerHTML={{
          __html: marked.parse(excerptTruncated),
        }}
      />
    </div>
  )
}
