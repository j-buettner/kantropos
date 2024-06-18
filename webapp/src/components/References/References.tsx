import { H2 } from '@/components/ui/Typography'
import { LLMQuery } from '@/hooks/useLLMQuery'
import { cn } from '@/lib/utils'
import { Info } from 'lucide-react'

interface ReferencesProps {
  reference?: LLMQuery['reference']
}
export function References(props: ReferencesProps) {
  if (props.reference === undefined) {
    return null
  }

  const { title, publicationYear, authors, paperAbstract } = props.reference
  const headline = getHeadline(title, publicationYear)

  return (
    <div className='flex flex-col gap-4 max-h-full overflow-auto p-5 xl:p-8'>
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
        {paperAbstract && (
          <div
            className='border-l-2 pl-2'
            dangerouslySetInnerHTML={{
              __html: `${paperAbstract.substring(0, 150)}...`,
            }}
          />
        )}
        {authors && <div className='italic'>{authors.join('; ')}</div>}
      </div>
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
